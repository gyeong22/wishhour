package com.star.wishhourbatch.keywordextraction.scheduler;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobParameters;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class KeywordExtractionScheduler {

    private final JobLauncher jobLauncher;

    @Qualifier("keywordExtractionJob")
    private final Job keywordExtractionJob;

    @Scheduled(cron = "${batch.keyword-extraction.cron:0 0 3 * * *}", zone = "Asia/Seoul")
    public void runKeywordExtractionJob() {
        try {
            JobParameters params = new JobParametersBuilder()
                    .addLong("runTime", System.currentTimeMillis())
                    .toJobParameters();

            var result = jobLauncher.run(keywordExtractionJob, params);
            log.info("KeywordExtraction job finished. jobName={}, runId={}",
                    keywordExtractionJob.getName(), result.getJobId());
        } catch (Exception e) {
            log.error("KeywordExtraction job failed to launch.", e);
        }
    }
}
