package com.star.wishhourbatch.keywordcounting.job;

import com.star.wishhourbatch.common.dto.KeywordCountRow;
import com.star.wishhourbatch.common.repository.KeywordCountJdbcRepository;
import com.star.wishhourbatch.keywordcounting.processor.KeywordCountItemProcessor;
import com.star.wishhourbatch.keywordcounting.reader.KeywordCountItemReader;
import com.star.wishhourbatch.keywordcounting.writer.KeywordCountItemWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.batch.core.configuration.annotation.StepScope;
import org.springframework.transaction.PlatformTransactionManager;

import java.time.Instant;

/**
 * 키워드 카운팅 Job 구성
 *
 * Job Parameters:
 * - from    (Long): 카운팅 시작 시각 (epochMilli)
 * - cutoff  (Long): 카운팅 종료 시각 (epochMilli, exclusive)
 * - runTime (Long): 실행 구분을 위한 현재 시각 (epochMilli)
 *
 * Step 구성:
 * - Step 1 (Chunk): wish_keyword 집계 → UserKeywordTotal, TargetKeywordTotal upsert
 *
 * Stats 재계산(UserStats, TargetStats)은 StatsMaterializationJobConfig 참고.
 * 어스아워 2회차 완료 후 EventBasedCountingScheduler가 별도로 실행한다.
 */
@Configuration
@RequiredArgsConstructor
public class KeywordCountingJobConfig {

    private static final int CHUNK_SIZE = 1000;

    private final PlatformTransactionManager txManager;
    private final JobRepository jobRepository;
    private final KeywordCountJdbcRepository keywordCountRepository;
    private final KeywordCountItemProcessor processor;
    private final KeywordCountItemWriter writer;

    @Bean
    public Job keywordCountingJob() {
        return new JobBuilder("keywordCountingJob", jobRepository)
                .start(keywordCountingStep())
                .build();
    }

    @Bean
    @StepScope
    public KeywordCountItemReader keywordCountItemReader(
            @Value("#{jobParameters['from']}") Long fromMillis,
            @Value("#{jobParameters['cutoff']}") Long cutoffMillis) {
        Instant from = Instant.ofEpochMilli(fromMillis);
        Instant cutoff = Instant.ofEpochMilli(cutoffMillis);
        return new KeywordCountItemReader(keywordCountRepository, from, cutoff);
    }

    @Bean
    public Step keywordCountingStep() {
        return new StepBuilder("keywordCountingStep", jobRepository)
                .<KeywordCountRow, KeywordCountRow>chunk(CHUNK_SIZE, txManager)
                .reader(keywordCountItemReader(null, null))
                .processor(processor)
                .writer(writer)
                .build();
    }
}
