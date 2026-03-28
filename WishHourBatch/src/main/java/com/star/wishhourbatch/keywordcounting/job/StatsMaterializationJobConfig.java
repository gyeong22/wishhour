package com.star.wishhourbatch.keywordcounting.job;

import com.star.wishhourbatch.common.repository.StatsJdbcRepository;
import com.star.wishhourbatch.keywordcounting.tasklet.StatsMaterializationTasklet;
import lombok.RequiredArgsConstructor;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.configuration.annotation.StepScope;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

/**
 * UserStats, TargetStats 재계산 Job 구성
 *
 * Job Parameters:
 * - eventId  (Long): 재계산 대상 이벤트 ID
 * - runTime  (Long): 실행 구분을 위한 현재 시각 (epochMilli)
 *
 * 실행 시점:
 * - 어스아워 이벤트 배치 2회차 완료 직후 EventBasedCountingScheduler가 단 1회 실행
 * - 정기 배치(새벽 2시)에서는 실행하지 않음
 */
@Configuration
@RequiredArgsConstructor
public class StatsMaterializationJobConfig {

    private final PlatformTransactionManager txManager;
    private final JobRepository jobRepository;
    private final StatsJdbcRepository statsRepository;

    @Bean
    public Job statsMaterializationJob() {
        return new JobBuilder("statsMaterializationJob", jobRepository)
                .start(statsMaterializationStep())
                .build();
    }

    @Bean
    @StepScope
    public StatsMaterializationTasklet statsMaterializationTasklet(
            @Value("#{jobParameters['eventId']}") Long eventId) {
        return new StatsMaterializationTasklet(statsRepository, eventId);
    }

    @Bean
    public Step statsMaterializationStep() {
        return new StepBuilder("statsMaterializationStep", jobRepository)
                .tasklet(statsMaterializationTasklet(null), txManager)
                .build();
    }
}
