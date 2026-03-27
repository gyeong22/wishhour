package com.star.wishhourbatch.moderation.scheduler;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobParameters;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class ModerationScheduler {

    private final JobLauncher jobLauncher;

    @Qualifier("moderationJob")
    private final Job moderationJob;

    @Value("${batch.moderation.cron:*/30 * * * * *}")
    private String moderationCron;

    @PostConstruct
    public void logScheduleConfig() {
        log.info("Moderation scheduler cron loaded: {}", moderationCron);
    }

    @Scheduled(cron = "${batch.moderation.cron:*/30 * * * * *}", zone = "Asia/Seoul")
    public void runModerationJob() {
        try {
            JobParameters params = new JobParametersBuilder()
                    .addLong("time", System.currentTimeMillis())
                    .toJobParameters();

            jobLauncher.run(moderationJob, params);
            log.info("Moderation job finished. jobName={}, runId={}",
                    moderationJob.getName(),
                    params.getLong("time"));
        } catch (Exception e) {
            log.error("욕설 검증 배치 실패 ...", e);
        }
    }
}
