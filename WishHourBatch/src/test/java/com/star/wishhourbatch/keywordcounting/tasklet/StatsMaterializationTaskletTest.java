package com.star.wishhourbatch.keywordcounting.tasklet;

import com.star.wishhourbatch.common.repository.StatsJdbcRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.batch.core.StepContribution;
import org.springframework.batch.core.scope.context.ChunkContext;
import org.springframework.batch.repeat.RepeatStatus;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

/**
 * StatsMaterializationTasklet 단위 테스트
 *
 * 검증 대상:
 * - execute() 호출 시 recomputeUserStats(eventId) 실행
 * - execute() 호출 시 recomputeTargetStats(eventId) 실행
 * - execute() 반환값이 RepeatStatus.FINISHED인지 확인
 * - 주어진 eventId가 repository 메서드에 그대로 전달되는지 확인
 *
 * 참고: statsMaterializationJob은 어스아워 이벤트 배치 2회차 완료 후에만 실행됨
 * 정기 배치(새벽 2시)에서는 실행하지 않음
 */
@ExtendWith(MockitoExtension.class)
class StatsMaterializationTaskletTest {

    @Mock
    private StatsJdbcRepository statsRepository;

    @Mock
    private StepContribution stepContribution;

    @Mock
    private ChunkContext chunkContext;

    // execute() 시 recomputeUserStats가 주어진 eventId로 정확히 1회 호출되는지 확인
    @Test
    void execute_호출_시_UserStats_재계산_실행() {
        StatsMaterializationTasklet tasklet = new StatsMaterializationTasklet(statsRepository, 42L);

        tasklet.execute(stepContribution, chunkContext);

        verify(statsRepository, times(1)).recomputeUserStats(42L);
    }

    // execute() 시 recomputeTargetStats가 주어진 eventId로 정확히 1회 호출되는지 확인
    @Test
    void execute_호출_시_TargetStats_재계산_실행() {
        StatsMaterializationTasklet tasklet = new StatsMaterializationTasklet(statsRepository, 42L);

        tasklet.execute(stepContribution, chunkContext);

        verify(statsRepository, times(1)).recomputeTargetStats(42L);
    }

    // execute()가 RepeatStatus.FINISHED를 반환해 Spring Batch가 Step을 정상 종료하는지 확인
    @Test
    void execute_반환값은_FINISHED() {
        StatsMaterializationTasklet tasklet = new StatsMaterializationTasklet(statsRepository, 1L);

        RepeatStatus status = tasklet.execute(stepContribution, chunkContext);

        assertThat(status).isEqualTo(RepeatStatus.FINISHED);
    }

    // tasklet이 생성자로 받은 eventId를 repository 메서드에 그대로 전달하는지 확인
    @Test
    void 주어진_eventId를_재계산_메서드에_그대로_전달() {
        // statsMaterializationJob은 어스아워 2회차 완료 후에만 실행됨 (정기 배치는 실행 안 함)
        // eventId는 항상 실제 이벤트 ID가 전달되며, tasklet은 그대로 repository에 위임
        StatsMaterializationTasklet tasklet = new StatsMaterializationTasklet(statsRepository, 7L);

        tasklet.execute(stepContribution, chunkContext);

        verify(statsRepository).recomputeUserStats(7L);
        verify(statsRepository).recomputeTargetStats(7L);
    }
}
