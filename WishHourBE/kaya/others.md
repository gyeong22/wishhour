
###################################################################################################################
Outbox 설명
###################################################################################################################

## Outbox가 뭐냐

Outbox는 "도메인 데이터 저장"과 "메시지 브로커 발행"을 안전하게 이어 주기 위한 패턴이다.

이 프로젝트에서는 위시를 저장한 뒤 바로 Kafka에 발행하지 않고, 먼저 DB의 `outbox_event` 테이블에 "발행할 이벤트"를 저장한 다음, 별도 publisher가 그 row를 읽어서 Kafka로 발행한다.

즉 구조는 아래처럼 본다.

```text
비즈니스 데이터 저장
  + 발행 예정 이벤트를 outbox_event에 저장
  -> 별도 publisher가 읽어서 Kafka 발행
```

## 왜 필요한가

Outbox를 쓰는 이유는 DB 저장과 Kafka 발행이 서로 어긋나는 상황을 줄이기 위해서다.

문제 상황 예시:

- 위시는 DB에 저장됐는데 Kafka 발행은 실패
- Kafka는 발행됐는데 DB 트랜잭션은 롤백

이런 상태가 생기면 downstream consumer는 이벤트를 받지 못하거나, 반대로 실제 데이터가 없는데 이벤트만 먼저 보게 된다.

Outbox는 이 문제를 줄이기 위해 "일단 DB에 이벤트를 같이 저장하고, 나중에 안전하게 발행"하는 구조를 쓴다.

## 이 프로젝트에서의 역할

현재 코드 기준으로 outbox는 위시 생성 이후의 비동기 후처리를 연결하는 허브 역할을 한다.

주요 흐름:

1. `WishServiceImpl`가 위시 생성 후 outbox 이벤트를 저장
2. `OutboxPublisher`가 주기적으로 `PENDING` 이벤트를 읽음
3. Kafka topic으로 발행
4. consumer들이 후속 작업 수행

이 프로젝트에서 이어지는 대표 흐름:

```text
Wish 생성
  -> WISH_CREATED outbox 저장
  -> Kafka 발행
  -> keyword consumer 실행
  -> WISH_KEYWORDS_EXTRACTED outbox 저장
  -> Kafka 발행
  -> embedding consumer 실행
```

관련 코드:

- [WishServiceImpl.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/wish/service/WishServiceImpl.java)
- [OutboxEvent.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/outbox/entity/OutboxEvent.java)
- [OutboxEventRepository.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/outbox/repository/OutboxEventRepository.java)
- [OutboxPublisher.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/outbox/publisher/OutboxPublisher.java)

## 현재 상태값은 어떻게 움직이나

`outbox_event`는 현재 대략 아래 상태 흐름으로 움직인다.

```text
PENDING -> SENT
PENDING -> FAILED -> PENDING -> SENT
```

설명:

- `PENDING`
  - 아직 발행되지 않았고, publisher가 읽어야 하는 상태
- `SENT`
  - Kafka 발행 성공
- `FAILED`
  - 발행 실패
  - backoff를 계산한 뒤 다시 `PENDING`으로 돌려 재시도

현재 코드에서는 publisher가 `PENDING` 상태만 조회한다.

## 읽고 나서 삭제하나, 계속 남나

현재 코드 기준으로는 삭제하지 않고 남는다.

정확히는:

- 발행 성공 시 row를 지우지 않고 `status = SENT`로 바꾼다
- 발행 실패 시 `attempts`, `next_retry_at`, `last_error`를 갱신한다

즉 현재 구조는 "발행 이력이 테이블에 계속 누적되는 방식"이다.

장점:

- 발행 이력 추적 가능
- 문제 발생 시 디버깅 가능
- 재시도 상태 확인 가능

단점:

- 장기간 운영하면 `outbox_event`가 계속 커진다

## 그럼 정리는 어떻게 하는 게 맞나

정리는 보통 별도 배치로 한다.

권장 방식:

- `PENDING`, `FAILED`
  - 남겨 두고 publisher가 계속 처리
- `SENT`
  - 일정 기간 보관 후 cleanup 배치로 삭제

예시 정책:

- `SENT` 후 7일 지난 row 삭제
- 또는 30일 지난 row 삭제

왜 배치가 맞나:

- 발행 직후 바로 지우면 운영 추적이 어려워진다
- `SENT` 데이터는 실시간 처리가 필요 없는 히스토리 데이터다
- 오래된 데이터만 주기적으로 지우면 된다

권장 cleanup 조건 예시:

```text
status = SENT
AND sent_at < now - retention_period
LIMIT N
```

주의할 점:

- 한 번에 너무 많이 지우지 말고 batch size를 둔다
- 오래된 `FAILED`를 어떻게 보관할지도 따로 정책을 정하는 편이 좋다

## 한 줄 요약

Outbox는 "DB 저장과 Kafka 발행을 안전하게 연결하는 중간 버퍼"다.
이 프로젝트에서는 위시 생성 이후 keyword/embedding 같은 비동기 후처리를 이어 주고, 현재는 성공한 이벤트도 삭제하지 않고 `SENT` 상태로 누적되므로, 나중에 `SENT` 정리 배치를 붙이는 것이 자연스럽다.

---

###################################################################################################################
Kafka 설명
###################################################################################################################

## Kafka가 뭐냐

Kafka는 이벤트를 비동기적으로 전달하는 메시지 브로커다.

이 프로젝트에서는 Kafka를 "후처리 분리용 이벤트 버스"처럼 쓰고 있다.
즉, 위시 생성 요청 안에서 모든 무거운 작업을 끝내지 않고, 이벤트를 Kafka로 흘려보낸 뒤 각 consumer가 자기 역할을 수행한다.

## 이 프로젝트에서 Kafka가 하는 역할

현재 Kafka는 주로 아래 후처리를 분리한다.

- 위시 생성 후 키워드 추출
- 키워드 추출 후 임베딩 생성
- 위시 생성 후 실시간 SSE 브로드캐스트
- 일부 wish raw 처리

즉 Kafka는 "위시 저장 이후의 비동기 fan-out 허브" 역할을 한다.

## 전체 동작 구조

이 프로젝트의 Kafka는 direct publish 구조가 아니라 outbox를 거쳐 동작한다.

```text
비즈니스 로직
  -> outbox_event 저장
  -> OutboxPublisher가 읽음
  -> Kafka topic 발행
  -> 각 consumer가 후속 처리
```

실제 흐름 예시:

```text
Wish 생성
  -> WISH_CREATED outbox 저장
  -> Kafka: wish.created.v1
      -> keyword consumer
      -> realtime consumer

keyword consumer
  -> WISH_KEYWORDS_EXTRACTED outbox 저장
  -> Kafka: wish.keywords.extracted.v1
      -> embedding consumer
```

## Producer는 누가 하냐

현재 Kafka producer 역할은 사실상 `OutboxPublisher`가 맡고 있다.

역할:

- `outbox_event`에서 `PENDING` row 조회
- topic 결정
- `KafkaTemplate<String, String>`으로 publish
- 성공 시 `SENT`
- 실패 시 retry 예약

관련 코드:

- [OutboxPublisher.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/outbox/publisher/OutboxPublisher.java)
- [OutboxProperties.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/outbox/config/OutboxProperties.java)

## 현재 보이는 topic

현재 코드 기준 주요 topic은 아래다.

- `wish.created.v1`
- `wish.keywords.extracted.v1`
- `wish.raw.created.v1`

설정 위치:

- [application.properties](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/resources/application.properties)

의미:

- `wish.created.v1`
  - 위시가 생성되었음을 알리는 이벤트
- `wish.keywords.extracted.v1`
  - 해당 위시의 keyword 추출이 끝났음을 알리는 이벤트
- `wish.raw.created.v1`
  - `wishraw` 처리용 레거시 토픽 성격

## 현재 consumer와 역할

### 1. `WishCreatedKeywordConsumer`

관련 코드:

- [WishCreatedKeywordConsumer.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/keyword/consumer/WishCreatedKeywordConsumer.java)

받는 topic:

- `wish.created.v1`

consumer group:

- `wish-keyword-worker`

하는 일:

- `WishCreatedEvent` 파싱
- LLM으로 키워드 추출
- `wish_keyword` 저장
- `WISH_KEYWORDS_EXTRACTED` outbox 저장

즉:

- Kafka에서 위시 생성 이벤트를 받아 keyword 파이프라인을 시작하는 consumer다.

### 2. `WishKeywordsExtractedEmbeddingConsumer`

관련 코드:

- [WishKeywordsExtractedEmbeddingConsumer.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/keyword/consumer/WishKeywordsExtractedEmbeddingConsumer.java)

받는 topic:

- `wish.keywords.extracted.v1`

consumer group:

- `wish-embedding-worker`

하는 일:

- `WishKeywordsExtractedEvent` 파싱
- 각 `keywordId`에 대해 embedding 생성
- `keyword_embedding` 저장

즉:

- keyword 추출 이후의 embedding 단계를 담당한다.

### 3. `RealtimeWishCreatedConsumer`

관련 코드:

- [RealtimeWishCreatedConsumer.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/realtime/consumer/RealtimeWishCreatedConsumer.java)

받는 topic:

- `wish.created.v1`

consumer group:

- `realtime-wish-consumer`

하는 일:

- `WishCreatedEvent` 파싱
- SSE 브로드캐스트 실행

즉:

- 같은 `wish.created.v1`를 keyword consumer도 듣고 realtime consumer도 듣는다.
- 다만 consumer group이 다르므로 서로 독립적으로 각각 처리한다.

### 4. `WishRawCreatedConsumer`

관련 코드:

- [WishRawCreatedConsumer.java](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/wishingest/consumer/WishRawCreatedConsumer.java)

받는 topic:

- `wish.raw.created.v1`

consumer group:

- `wish-ingest-worker`

하는 일:

- `WishRawCreatedEvent` 파싱
- `WishRawProcessorService` 실행

주의:

- listener는 존재하지만 현재 메인 흐름에서 적극적으로 쓰이는 producer 경로는 뚜렷하지 않다.
- 레거시/과도기 축으로 보는 편이 안전하다.

## consumer group이 왜 중요하냐

Kafka에서 같은 topic을 여러 consumer가 읽더라도, consumer group이 다르면 각 그룹이 독립적으로 한 번씩 이벤트를 받는다.

이 프로젝트에서는 이 특성을 이용해서:

- `wish.created.v1`
  - keyword 처리도 하고
  - realtime 처리도 하고

둘 다 하도록 구성되어 있다.

즉:

- topic은 같아도
- group이 다르면
- 서로 다른 후처리 파이프라인으로 fan-out 가능하다.

## Ack 방식은 어떻게 되어 있나

현재 설정은 manual ack 방식이다.

설정:

- `spring.kafka.consumer.enable-auto-commit=false`
- `spring.kafka.listener.ack-mode=manual`

의미:

- 메시지를 읽었다고 자동 commit하지 않는다
- consumer가 실제 처리 성공 후 `acknowledgment.acknowledge()`를 호출해야 offset이 확정된다

장점:

- 처리 실패 시 재처리 가능성 유지
- 비즈니스 처리와 메시지 소비 완료 시점을 더 안전하게 맞출 수 있다

## bootstrap server는 어디냐

개발 환경 기준:

- `localhost:9092`

운영 기본값 기준:

- `kafka:9092`

설정 위치:

- [application-dev.properties](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/resources/application-dev.properties)
- [application-prod.properties](/C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/resources/application-prod.properties)

## 한 번에 보기

### Producer

- `OutboxPublisher`

### Topic

- `wish.created.v1`
- `wish.keywords.extracted.v1`
- `wish.raw.created.v1`

### Consumer

- `WishCreatedKeywordConsumer`
- `WishKeywordsExtractedEmbeddingConsumer`
- `RealtimeWishCreatedConsumer`
- `WishRawCreatedConsumer`

### GroupId

- `wish-keyword-worker`
- `wish-embedding-worker`
- `realtime-wish-consumer`
- `wish-ingest-worker`

### Payload

- `WishCreatedEvent`
- `WishKeywordsExtractedEvent`
- `WishRawCreatedEvent`

## 한 줄 요약

Kafka는 이 프로젝트에서 "위시 생성 이후의 무거운 후처리와 실시간 후처리를 분리해서 각각 독립적으로 수행하게 만드는 이벤트 허브"로 동작한다.
그리고 그 발행은 직접 publish가 아니라 outbox를 거쳐 이뤄진다.



###################################################################################################################
ingest 로직
###################################################################################################################

실제 사용 지점은 wishIngestService.ingest(...)가 내려간 뒤, 그 안에서 호출하는 wishService.createWish(...) 쪽입니다.

  흐름을 코드 기준으로 풀면 이렇습니다.

  1. /C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/wishingest/controller/WishIngestController.java
     ingestWish()는 wishIngestService.ingest(...)만 호출합니다.
  2. /C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/wishingest/service/WishIngestService.java
     여기서 먼저 wish_raw를 저장합니다.
      - idempotencyKey 중복 확인
      - 없으면 WishRaw를 RECEIVED 상태로 저장
      - 그 다음 createWish(...) 또는 createWishByLink(...) 호출
      - 성공하면 wish_raw.markProcessed(wishId)
  3. /C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/wish/service/WishServiceImpl.java
     createWish(...) 안에서 실제 outbox가 생성됩니다.
      - wish 저장
      - moderation 검사
      - 정상일 때 enqueueWishCreatedEvent(...) 호출
      - 여기서 outbox_event row를 eventType = WISH_CREATED, status = PENDING으로 저장
  4. /C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/outbox/publisher/OutboxPublisher.java
     이 스케줄러가 나중에 PENDING outbox를 읽어서 Kafka로 발행합니다.
      - WISH_CREATED -> wish.created.v1
      - 성공하면 SENT
  5. 이후 consumer들이 후처리합니다.
      - /C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/keyword/consumer/WishCreatedKeywordConsumer.java
      - /C:/Users/SSAFY/Documents/GitHub/S14P21C107/WishHourBE/src/main/java/com/star/wishhourbe/realtime/consumer/RealtimeWishCreatedConsumer.java

  즉 이 엔드포인트의 outbox 역할은 한 줄로 말하면 이겁니다.

  - API는 소원 저장까지만 책임지고
  - 그 뒤 키워드 추출, 실시간 전파 같은 후처리는 outbox -> Kafka로 넘긴다

  주의할 점도 있습니다.

  - idempotencyKey가 중복이면 기존 wishId를 반환하므로 새 outbox가 안 생길 수 있습니다.
  - moderation에서 숨김 처리되면 createWish()가 enqueueWishCreatedEvent() 전에 리턴하므로 outbox가 안 생깁니다.
  - USER 링크 경로인 createWishByLink()는 현재 코드상 enqueueWishCreatedEvent(...)가 주석 처리돼 있어서, 지금은 TARGET 경로와 다르게 outbox가 안 붙어 있습니
    다. 이건 구조상 의도인지 누락인지 확인이 필요합니다.

  짧게 시퀀스로 쓰면:

  POST /wishingest
  -> WishIngestService.ingest
  -> wish_raw 저장
  -> WishService.createWish
  -> wish 저장
  -> outbox_event(WISH_CREATED) 저장
  -> 응답 반환
  -> OutboxPublisher가 Kafka 발행
  -> keyword / realtime consumer 후처리
