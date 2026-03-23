package com.star.wishhourbe.wish.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.country.repository.CountryRepository;
import com.star.wishhourbe.country.service.CountryInfoService;
import com.star.wishhourbe.keyword.dto.KeywordExtractionRequest;
import com.star.wishhourbe.keyword.dto.KeywordExtractionResult;
import com.star.wishhourbe.target.repository.TargetRepository;
import com.star.wishhourbe.user.repository.UserRepository;
import com.star.wishhourbe.wish.repository.WishKeywordRepository;
import com.star.wishhourbe.keyword.service.KeywordExtractionService;
import com.star.wishhourbe.keyword.service.KeywordService;
import com.star.wishhourbe.moderation.dto.ModerationResponse;
import com.star.wishhourbe.moderation.service.ModerationService;
import com.star.wishhourbe.outbox.dto.WishCreatedEvent;
import com.star.wishhourbe.outbox.entity.OutboxEvent;
import com.star.wishhourbe.outbox.entity.OutboxEventStatus;
import com.star.wishhourbe.outbox.repository.OutboxEventRepository;
import com.star.wishhourbe.sharelink.entity.ShareLink;
import com.star.wishhourbe.sharelink.repository.ShareLinkRepository;
import com.star.wishhourbe.stats.service.WishStatsProjectionService;
import com.star.wishhourbe.target.service.TargetService;
import com.star.wishhourbe.user.entity.Role;
import com.star.wishhourbe.wish.dto.*;
import com.star.wishhourbe.wish.entity.*;
import com.star.wishhourbe.wish.repository.WishRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
//@Transactional(readOnly = true)
@Slf4j
public class WishServiceImpl implements WishService {

    private static final Set<String> ALLOWED_SEARCH_FIELDS = Set.of("content");
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdAt");
    private static final Set<String> ALLOWED_SORT_TYPES = Set.of("ASC", "DESC");

    // repository
    private final WishRepository wishRepository;
    private final CountryRepository countryRepository;
    private final ShareLinkRepository shareLinkRepository;
    private final OutboxEventRepository outboxEventRepository;
    private final WishKeywordRepository wishKeywordRepository;
    private final TargetRepository targetRepository;

    private final WishStatsProjectionService wishStatsProjectionService;
    private final ObjectMapper objectMapper;

    // service
    private final KeywordExtractionService keywordExtractionService;
    private final ModerationService moderationService;
    private final CountryInfoService countryInfoService;
    private final KeywordService keywordService;
    private final TargetService targetService;

    private static final int WISH_CONTENT_MAX_LENGTH = 500;
    private static final Long DUMMY_COUNTRY_ID = 1L;
    private static final Long DUMMY_TARGET_ID = 1L;
    private final UserRepository userRepository;


    @Override
    @Transactional
    public Long createWish(WishCreateRequest request, Long writerUserId) {
        // TODO 소원 기본 validate
        // 1. validate(빈 소원, length, 누구에게 보내는지)
        if(request == null) throw new CustomException(ErrorCode.INVALID_INPUT);
        // req에서 확인하는 것: 길이, null. recipientType 존재 여부

        // TYPE: target: 존재하는지(있으면 ID get), 없으면 target insert 후 id
        String name = request.getRecipientTarget();
        Long categoryId = request.getCategoryId();
        Long targetId = targetService.getOrCreateTargetId(name, categoryId);
        // TYPE: category 존재하는지, ID get해서 insert(없으면 예외)

        // TODO 국가: 요청 헤더에서 국가 코드 읽어서 해당 코드로 country 조회
        Long countryId = 410L;

        // TODO 욕설 검증 분리하기
        Wish wish = Wish.builder()
                .writerUserId(writerUserId) // UserPrincipal에서 꺼내서 넣기
                .countryId(countryId) // TODO 엔티티 nullable 없애기
                .nickname(request.getNickname())
                .content(request.getContent())
                .status(WishStatus.ACTIVE)
                .recipientTargetId(targetId)
                .recipientType(RecipientType.TARGET)
                .eventId(request.getEventId())
                .build();

        Wish savedWish = wishRepository.save(wish);
        wishRepository.flush();

        log.info("-------------------------저장 완료");
        // 소원 내용 validate
            // 1. 욕설 포함 여부
            // 모델 검증 결과 테이블에 저장
            // 점수 임계치 이상인 경우 바로 hidden
        String content = request.getContent();
        Long wishId = savedWish.getId();


        // 임계치 이상이면 숨기기
        boolean isValid = validateWishContent(content, wishId);
        log.info("-------------------------욕설 검사 결과: " + isValid);
        if(!isValid) {
            patchModerationResult(savedWish, WishStatus.HIDDEN);
        }



        // TODO 2. 개인정보 포함 여부
        // TYPE: target: 계좌번호, 전화번호

        // TODO 중복 확인(레디스에 넣고 일정 초 이후에 같은 내용 등록 가능)

        // 소원 내용에서 키워드 추출 후 저장
        // invalid하면처리할 필요 없음.
        if(!isValid) return savedWish.getId();


        KeywordExtractionResult keywordResult = keywordExtractionService.extract(new KeywordExtractionRequest(content));
        for(String keyword : keywordResult.keywords()) {
            log.info("-------------------------처리하는 키워드: " + keyword);
            // 1. 소원 키워드 있는지 확인하고 get -> 없으면 임베딩까지 생성
            Long keywordId = keywordService.getOrCreateKeywordId(keyword);

            // 2. wishKeyword에 추가
            log.info("-------------------------키워드 저장: " + keyword);
            WishKeyword wishKeyword = new WishKeyword(wishId, keywordId);
            wishKeywordRepository.save(wishKeyword);
        }

        // kjs: createWish 성공 직후 stats projection/after-commit 집계를 연결한다.
        wishStatsProjectionService.recordWishActivated(savedWish, categoryId);
        enqueueWishCreatedEvent(savedWish.getId(), "KR", request.getNickname(), request.getContent());
        return savedWish.getId();
    }

    private boolean validateWishContent(String content, Long wishId) {
        ModerationResponse res = moderationService.score(content, 0.9, wishId);

        return !res.is_abusive();
    }


    @Override
    @Transactional
    public Long createWishByLink(String token, WishCreateByLinkRequest request, Long userId) {
        // 1. 토큰으로 링크 조회
        ShareLink shareLink = shareLinkRepository.findByToken(token)
                .orElseThrow(() -> new CustomException(ErrorCode.SHARE_LINK_NOT_FOUND));

        // 2. 링크 상태 검증
        if (!shareLink.isActive()) {
            throw new CustomException(ErrorCode.SHARE_LINK_INACTIVE);
        }

        if (shareLink.isExpired()) {
            throw new CustomException(ErrorCode.SHARE_LINK_EXPIRED);
        }
        // TODO 욕설 검증 분리하기
        // 3. Wish 생성
        Wish wish = Wish.builder()
                .writerUserId(userId) // UserPrincipal에서 꺼내서 넣기
                .countryId(410L) // TODO 엔티티 nullable 없애기
                .nickname(request.getNickname())
                .content(request.getContent())
                .status(WishStatus.ACTIVE)
                .recipientUserId(shareLink.getUserId()) //shareLink.getUserId()
                .recipientType(RecipientType.USER)
                .shareLinkId(shareLink.getId())
                .eventId(shareLink.getEventId())
                .build();

        // 4. 저장
        Wish savedWish = wishRepository.save(wish);
        wishRepository.flush();

        log.info("-------------------------저장 완료");
        // 소원 내용 validate
        // 1. 욕설 포함 여부
        // 모델 검증 결과 테이블에 저장
        // 점수 임계치 이상인 경우 바로 hidden
        String content = request.getContent();
        Long wishId = savedWish.getId();

        // 임계치 이상이면 숨기기
        boolean isValid = validateWishContent(content, wishId);
        log.info("-------------------------욕설 검사 결과: " + isValid);
        if(!isValid) {
            patchModerationResult(savedWish, WishStatus.HIDDEN);
        }

        if(!isValid) return savedWish.getId();


        KeywordExtractionResult keywordResult = keywordExtractionService.extract(new KeywordExtractionRequest(content));
        for(String keyword : keywordResult.keywords()) {
            log.info("-------------------------처리하는 키워드: " + keyword);
            // 1. 소원 키워드 있는지 확인하고 get -> 없으면 임베딩까지 생성
            Long keywordId = keywordService.getOrCreateKeywordId(keyword);

            // 2. wishKeyword에 추가
            log.info("-------------------------키워드 저장: " + keyword);
            WishKeyword wishKeyword = new WishKeyword(wishId, keywordId);
            wishKeywordRepository.save(wishKeyword);
        }



        // kjs: 링크 생성 소원도 동일하게 stats projection/after-commit 집계 대상으로 반영한다.
        wishStatsProjectionService.recordWishActivated(savedWish, null);
//        enqueueWishCreatedEvent(savedWish.getId(), "KR", request.getNickname(), request.getContent());
        return savedWish.getId();
    }

    private void enqueueWishCreatedEvent(Long wishId, String country, String nickname, String content) {
        OutboxEvent outboxEvent = OutboxEvent.builder()
                .aggregateType("WISH")
                .aggregateId(wishId)
                .eventType("WISH_CREATED")
                .payload(serializeWishCreatedPayload(wishId, country, nickname, content))
                .status(OutboxEventStatus.PENDING)
                .attempts(0)
                .nextRetryAt(Instant.now())
                .build();
        outboxEventRepository.save(outboxEvent);
    }

    private String serializeWishCreatedPayload(Long wishId, String country, String nickname, String content) {
        try {
            return objectMapper.writeValueAsString(new WishCreatedEvent(wishId, nickname, content, country));
        } catch (JsonProcessingException e) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    @Override
    public WishDetailResponse getWish(Long wishId, Long userId, Role role) {
        Wish wish = wishRepository.findById(wishId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));


        // 소원 type이 user고 role이 USER인데 -> recipientID가 loginUserId가 아니면
//        if(wish.getRecipientType()==RecipientType.USER && role == Role.USER && !(userId.equals(wish.getRecipientUserId())) || userId.equals(wish.getWriterUserId())) {
//            throw new CustomException(ErrorCode.FORBIDDEN);
//        }
        // status 확인: hidden이면 관리자만 볼 수 있도록
        if(wish.getStatus() == WishStatus.HIDDEN) {
            if(role == Role.USER) throw new CustomException(ErrorCode.FORBIDDEN);
        }

        if(wish.getRecipientType()==RecipientType.USER) {
            if(role == null) throw new CustomException(ErrorCode.FORBIDDEN);
            if(role == Role.USER) {
                if(!userId.equals(wish.getWriterUserId()) && !userId.equals(wish.getRecipientUserId())) throw new CustomException(ErrorCode.FORBIDDEN);
            }
        }

        String country = "KR"; // TODO country로 바꾸기
        Long recipientUserId = wish.getRecipientUserId();
        Long recipientTargetId = wish.getRecipientTargetId();

        String recipientUser =  recipientUserId == null ? null : userRepository.getUserById(recipientUserId).getNickname();
        String recipientTarget = recipientTargetId == null ? null : targetRepository.getTargetById(recipientTargetId).getName();


        WishDetailResponse wishDetail = WishDetailResponse.builder()
                .wishId(wish.getId())
                .country(country) // TODO country 조회해서
                .nickname(wish.getNickname())
                .content(wish.getContent())
                .status(wish.getStatus())
                .recipientType(wish.getRecipientType())
                .recipientUser(recipientUser) // User로
                .recipientTarget(recipientTarget) // Target으로
                .createdAt(wish.getCreatedAt())
                .updatedAt(wish.getUpdatedAt())
                .eventId(wish.getEventId())
                .build();

        return wishDetail;
    }

    @Transactional
    public WishStatusUpdateResponse patchWishStatus(Long wishId, @Valid WishStatusUpdateRequest request, Long userId) {
        // TODO userId로 user 조회 후 권한 확인
        // ADMIN만 수정 가능

        Wish wish = wishRepository.findById(wishId).orElseThrow(() -> new CustomException(ErrorCode.WISH_NOT_FOUND));

        wish.updateStatus(request.getStatus());

        wishRepository.flush(); // 업데이트 시간 반영

        return WishStatusUpdateResponse.builder()
                .wishId(wishId)
                .status(wish.getStatus())
                .updatedAt(wish.getUpdatedAt())
                .build();
    }

    @Transactional
    public boolean patchModerationResult(Wish wish, WishStatus status) {
        wish.updateStatus(status);

        wishRepository.flush();

        return true;
    }

    // 실시간 소원 목록
    @Override
    @Transactional(readOnly = true)
    public List<RealtimeWishDto> getRealtimeWishes(int size) {
        Pageable pageable = PageRequest.of(0, size);
        List<Wish> wishes= wishRepository.findLatestRealtimeWishes(pageable);

        return wishes.stream()
                .map(RealtimeWishDto::from)
                .toList();
    }

    @Override
    public CursorPageResponse<WishSummaryResponse> searchWishes(WishSearchRequest request) {
        validate(request);

        int fetchSize = request.getSize() + 1;
        Pageable pageable = PageRequest.of(0, fetchSize);

        List<Wish> wishes = fetchWishes(request, pageable);

        boolean hasNext = wishes.size() > request.getSize();
        if (hasNext) {
            wishes = wishes.subList(0, request.getSize());
        }

        List<WishSummaryResponse> items = wishes.stream()
                .map(this::from)
                .toList();

        String nextCursor = null;
        if (hasNext && !items.isEmpty()) {
            WishSummaryResponse last = items.get(items.size() - 1);
            nextCursor = last.getCreatedAt().toString() + "_" + last.getWishId();
        }

        return CursorPageResponse.of(items, nextCursor, hasNext);
    }

    private List<Wish> fetchWishes(WishSearchRequest request, Pageable pageable) {
        String keyword = request.getKeyword();
        boolean isDesc = "DESC".equalsIgnoreCase(request.getSortType());
        Long countryId = request.getCountryId();
        boolean hasCountry = countryId != null;

        if (request.getCursor() == null) {
            return fetchFirstPage(keyword, countryId, hasCountry, isDesc, pageable);
        }

        Instant cursorCreatedAt = parseCursorCreatedAt(request.getCursor());
        Long cursorId = parseCursorId(request.getCursor());

        return fetchNextPage(keyword, countryId, hasCountry, isDesc, cursorCreatedAt, cursorId, pageable);
    }

    private List<Wish> fetchFirstPage(String keyword, Long countryId, boolean hasCountry,
                                       boolean isDesc, Pageable pageable) {
        if (hasCountry && isDesc) {
            return wishRepository.searchFirstPageDescWithCountry(keyword, countryId, pageable);
        }
        if (hasCountry) {
            return wishRepository.searchFirstPageAscWithCountry(keyword, countryId, pageable);
        }
        if (isDesc) {
            return wishRepository.searchFirstPageDesc(keyword, pageable);
        }
        return wishRepository.searchFirstPageAsc(keyword, pageable);
    }

    private List<Wish> fetchNextPage(String keyword, Long countryId, boolean hasCountry,
                                      boolean isDesc, Instant cursorCreatedAt, Long cursorId,
                                      Pageable pageable) {
        if (hasCountry && isDesc) {
            return wishRepository.searchNextPageDescWithCountry(keyword, countryId, cursorCreatedAt, cursorId, pageable);
        }
        if (hasCountry) {
            return wishRepository.searchNextPageAscWithCountry(keyword, countryId, cursorCreatedAt, cursorId, pageable);
        }
        if (isDesc) {
            return wishRepository.searchNextPageDesc(keyword, cursorCreatedAt, cursorId, pageable);
        }
        return wishRepository.searchNextPageAsc(keyword, cursorCreatedAt, cursorId, pageable);
    }

    private void validateCreateRequest(WishCreateRequest request) {
        // 자기 자신에게 보내는 소원 불가능

        // USER면 recipientUserId 필수

        // TARGET이면 recipientTargetId 필수
    }

    private void validate(WishSearchRequest request) {
        if (request.getCountryId() != null) {
            countryRepository.findById(request.getCountryId())
                    .orElseThrow(() -> new CustomException(ErrorCode.COUNTRY_NOT_FOUND));
        }
        if (request.getCursor() != null) {
            validateCursor(request.getCursor());
        }
    }

    private void validateCursor(String cursor) {
        int firstUnderscore = cursor.indexOf("_");
        if (firstUnderscore <= 0 || firstUnderscore == cursor.length() - 1) {
            throw new CustomException(ErrorCode.INVALID_CURSOR);
        }
        try {
            Instant.parse(cursor.substring(0, firstUnderscore));
            Long.parseLong(cursor.substring(firstUnderscore + 1));
        } catch (Exception e) {
            throw new CustomException(ErrorCode.INVALID_CURSOR);
        }
    }

    @Override
    public CursorPageResponse<WishSummaryResponse> searchSentWishes(Long userId, SentWishSearchRequest request) {
        validateSentWishRequest(request);

        int fetchSize = request.getSize() + 1;
        Pageable pageable = PageRequest.of(0, fetchSize);

        List<Wish> wishes = fetchSentWishes(userId, request, pageable);

        boolean hasNext = wishes.size() > request.getSize();
        if (hasNext) {
            wishes = wishes.subList(0, request.getSize());
        }

        List<WishSummaryResponse> items = wishes.stream()
                .map(this::from)
                .toList();

        String nextCursor = null;
        if (hasNext && !items.isEmpty()) {
            WishSummaryResponse last = items.get(items.size() - 1);
            nextCursor = last.getCreatedAt().toString() + "_" + last.getWishId();
        }

        return CursorPageResponse.of(items, nextCursor, hasNext);
    }

    private List<Wish> fetchSentWishes(Long userId, SentWishSearchRequest request, Pageable pageable) {
        boolean hasKeyword = request.getKeyword() != null && !request.getKeyword().isBlank();

        if (request.getCursor() == null) {
            if (hasKeyword) {
                return wishRepository.findSentWishesFirstPageWithKeyword(userId, request.getKeyword(), pageable);
            }
            return wishRepository.findSentWishesFirstPage(userId, pageable);
        }

        Instant cursorCreatedAt = parseCursorCreatedAt(request.getCursor());
        Long cursorId = parseCursorId(request.getCursor());

        if (hasKeyword) {
            return wishRepository.findSentWishesNextPageWithKeyword(userId, request.getKeyword(), cursorCreatedAt, cursorId, pageable);
        }
        return wishRepository.findSentWishesNextPage(userId, cursorCreatedAt, cursorId, pageable);
    }

    private void validateSentWishRequest(SentWishSearchRequest request) {
        if (!ALLOWED_SORT_FIELDS.contains(request.getSortField())) {
            throw new CustomException(ErrorCode.INVALID_SORT_FIELD);
        }
        if (request.getSize() < 1 || request.getSize() > 50) {
            throw new CustomException(ErrorCode.INVALID_SIZE);
        }
        if (request.getCursor() != null) {
            validateCursor(request.getCursor());
        }
    }

    @Override
    public OffsetPageResponse<WishSummaryResponse> searchInboxWishes(Long userId, InboxWishSearchRequest request) {
        validateInboxRequest(request);

        Sort sort = "ASC".equalsIgnoreCase(request.getSortType())
                ? Sort.by(Sort.Order.asc(request.getSortField()), Sort.Order.asc("id"))
                : Sort.by(Sort.Order.desc(request.getSortField()), Sort.Order.desc("id"));

        Pageable pageable = PageRequest.of(request.getPage(), request.getSize(), sort);

        boolean hasKeyword = request.getKeyword() != null && !request.getKeyword().isBlank();

        Page<Wish> wishPage = hasKeyword
                ? wishRepository.findInboxWishesWithKeyword(userId, request.getKeyword(), pageable)
                : wishRepository.findInboxWishes(userId, pageable);

        Page<WishSummaryResponse> dtoPage = wishPage.map(this::from);
        return OffsetPageResponse.from(dtoPage);
    }

    private void validateInboxRequest(InboxWishSearchRequest request) {
        if (request.getPage() < 0) {
            throw new CustomException(ErrorCode.INVALID_PAGE);
        }
        if (request.getSize() < 1 || request.getSize() > 50) {
            throw new CustomException(ErrorCode.INVALID_SIZE);
        }
        if (!ALLOWED_SEARCH_FIELDS.contains(request.getSearchField())) {
            throw new CustomException(ErrorCode.INVALID_SEARCH_FIELD);
        }
        if (!ALLOWED_SORT_FIELDS.contains(request.getSortField())) {
            throw new CustomException(ErrorCode.INVALID_SORT_FIELD);
        }
        if (!ALLOWED_SORT_TYPES.contains(request.getSortType().toUpperCase())) {
            throw new CustomException(ErrorCode.INVALID_SORT_TYPE);
        }
    }

    private Instant parseCursorCreatedAt(String cursor) {
        return Instant.parse(cursor.substring(0, cursor.indexOf("_")));
    }

    private Long parseCursorId(String cursor) {
        return Long.parseLong(cursor.substring(cursor.indexOf("_") + 1));
    }

    private WishSummaryResponse from(Wish wish) {
        String country = "KR"; // TODO country로 바꾸기
        Long recipientUserId = wish.getRecipientUserId();
        Long recipientTargetId = wish.getRecipientTargetId();

        String recipientUser =  recipientUserId == null ? null : userRepository.getUserById(recipientUserId).getNickname();
        String recipientTarget = recipientTargetId == null ? null : targetRepository.getTargetById(recipientTargetId).getName();

        return  WishSummaryResponse.builder()
                .wishId(wish.getId())
                .country(country)
                .nickname(wish.getNickname())
                .content(wish.getContent())
                .recipientType(wish.getRecipientType())
                .recipientUser(recipientUser)
                .recipientTarget(recipientTarget)
                .createdAt(wish.getCreatedAt())
                .eventId(wish.getEventId())
                .preview(WishSummaryResponse.buildPreview(wish))
                .status(wish.getStatus())
                .build();
    }
}
