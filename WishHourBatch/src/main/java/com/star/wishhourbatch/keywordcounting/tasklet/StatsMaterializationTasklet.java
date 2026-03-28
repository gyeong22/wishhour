package com.star.wishhourbatch.keywordcounting.tasklet;

import com.star.wishhourbatch.common.repository.StatsJdbcRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.StepContribution;
import org.springframework.batch.core.scope.context.ChunkContext;
import org.springframework.batch.core.step.tasklet.Tasklet;
import org.springframework.batch.repeat.RepeatStatus;
import org.springframework.lang.Nullable;

/**
 * UserStats, TargetStats 재계산 Tasklet
 * - keyword.group_id 기반으로 UserStats, TargetStats를 이벤트별로 전체 재계산
 * - 클러스터링이 완료(group_id 존재)된 키워드만 반영
 * - 매 배치 실행마다 해당 이벤트의 stats를 지우고 새로 계산
 */
@Slf4j
@RequiredArgsConstructor
public class StatsMaterializationTasklet implements Tasklet {

    private final StatsJdbcRepository statsRepository;
    private final Long eventId;

    @Nullable
    @Override
    public RepeatStatus execute(StepContribution contribution, ChunkContext chunkContext) {
        log.info("Stats 재계산 시작: eventId={}", eventId);

        statsRepository.recomputeUserStats(eventId);
        log.info("UserStats 재계산 완료: eventId={}", eventId);

        statsRepository.recomputeTargetStats(eventId);
        log.info("TargetStats 재계산 완료: eventId={}", eventId);

        return RepeatStatus.FINISHED;
    }
}
