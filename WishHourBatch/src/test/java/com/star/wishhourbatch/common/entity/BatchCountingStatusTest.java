package com.star.wishhourbatch.common.entity;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * BatchCountingStatus 엔티티 단위 테스트
 *
 * 검증 대상:
 * - 신규 생성 시 초기값 (runCount=0, readyForPublic=false, lastCountedAt=null)
 * - incrementRun(): runCount 증가 + lastCountedAt 갱신
 * - markReadyForPublic(): readyForPublic 플래그 true 전환
 * - 어스아워 1회차 → 2회차 → 공개 마킹 전체 시나리오
 */
class BatchCountingStatusTest {

    // 신규 이벤트 배치 상태 생성 시 모든 필드가 기본값인지 확인
    @Test
    void 초기_상태_runCount는_0_readyForPublic은_false() {
        BatchCountingStatus status = BatchCountingStatus.builder()
                .eventId(1L)
                .build();

        assertThat(status.getRunCount()).isEqualTo(0);
        assertThat(status.isReadyForPublic()).isFalse();
        assertThat(status.getLastCountedAt()).isNull();
    }

    // incrementRun() 1회 호출 시 runCount가 0 → 1로 증가하는지 확인
    @Test
    void incrementRun_호출_시_runCount_1_증가() {
        BatchCountingStatus status = BatchCountingStatus.builder()
                .eventId(1L)
                .build();

        status.incrementRun();

        assertThat(status.getRunCount()).isEqualTo(1);
    }

    // incrementRun() 2회 호출 시 runCount가 2가 되는지 확인 (어스아워 최대 실행 횟수)
    @Test
    void incrementRun_두_번_호출_시_runCount_2() {
        BatchCountingStatus status = BatchCountingStatus.builder()
                .eventId(1L)
                .build();

        status.incrementRun();
        status.incrementRun();

        assertThat(status.getRunCount()).isEqualTo(2);
    }

    // incrementRun() 호출 후 lastCountedAt이 현재 시각으로 설정되는지 확인
    // 2회차 딜레이(15분) 계산에 사용되므로 정확한 시각 기록이 중요
    @Test
    void incrementRun_호출_시_lastCountedAt이_null이_아님() {
        BatchCountingStatus status = BatchCountingStatus.builder()
                .eventId(1L)
                .build();

        Instant before = Instant.now();
        status.incrementRun();
        Instant after = Instant.now();

        assertThat(status.getLastCountedAt()).isNotNull();
        assertThat(status.getLastCountedAt()).isBetween(before, after);
    }

    // markReadyForPublic() 호출 시 readyForPublic이 true로 전환되는지 확인
    // BE가 이 플래그를 보고 통계 공개 여부를 결정함
    @Test
    void markReadyForPublic_호출_시_readyForPublic이_true() {
        BatchCountingStatus status = BatchCountingStatus.builder()
                .eventId(1L)
                .build();

        status.markReadyForPublic();

        assertThat(status.isReadyForPublic()).isTrue();
    }

    // 어스아워 전체 흐름 시나리오:
    // 1회차 완료 → runCount=1, readyForPublic=false (아직 공개 불가)
    // 2회차 완료 → runCount=2
    // markReadyForPublic() → readyForPublic=true (BE가 통계 공개 가능)
    @Test
    void 두_번째_회차_완료_후_readyForPublic_true_시나리오() {
        BatchCountingStatus status = BatchCountingStatus.builder()
                .eventId(99L)
                .build();

        // 1회차
        status.incrementRun();
        assertThat(status.getRunCount()).isEqualTo(1);
        assertThat(status.isReadyForPublic()).isFalse();

        // 2회차
        status.incrementRun();
        assertThat(status.getRunCount()).isEqualTo(2);

        // 2회 완료 후 공개 마킹
        status.markReadyForPublic();
        assertThat(status.isReadyForPublic()).isTrue();
    }
}
