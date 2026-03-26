package com.star.wishhourbatch.moderation.job;

import com.star.wishhourbatch.moderation.tasklet.ModerationTasklet;
import lombok.RequiredArgsConstructor;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

@Configuration
@RequiredArgsConstructor
public class ModerationBatchConfig {
    // 배치구조 정의 (Job, Step 등록함)

    private final PlatformTransactionManager txManager;
    private final ModerationTasklet moderationTasklet;
    private final JobRepository jobRepository;

    @Bean
    public Job moderationJob(){
        return new JobBuilder("moderationJob", jobRepository)
                .start(moderationStep())
                .build();
    }


    @Bean
    public Step moderationStep(){
        return new StepBuilder("moderationStep", jobRepository)
                .tasklet(moderationTasklet, txManager)
                .build();
    }
}
