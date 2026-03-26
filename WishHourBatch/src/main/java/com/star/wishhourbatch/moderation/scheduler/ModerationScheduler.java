package com.star.wishhourbatch.moderation.scheduler;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobParameters;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class ModerationScheduler {

    private final JobLauncher jobLauncher;

    @Qualifier("moderationJob")
    private final Job moderationJob;

    // 한시간마다 실행
    @Scheduled(cron = "${batch.moderation.cron:0 0 * * * *}", zone = "Asia/Seoul")
    public void runModerationJob() {
        try {
            JobParameters params = new JobParametersBuilder()
                    .addLong("time", System.currentTimeMillis())
                    .toJobParameters();

            jobLauncher.run(moderationJob, params);
            log.info("욕설 검사 작업 완료. jobName={}, runId={}",
                    moderationJob.getName(),
                    params.getLong("time"));
        } catch (Exception e) {
            log.error("Failed to execute moderation batch job.", e);
        }
    }
}
