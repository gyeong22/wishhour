package com.star.wishhourbatch.internal;

import com.star.wishhourbatch.keywordcounting.scheduler.EventBasedCountingScheduler;
import com.star.wishhourbatch.keywordcounting.scheduler.KeywordCountingScheduler;
import com.star.wishhourbatch.keywordextraction.scheduler.KeywordExtractionScheduler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobParameters;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * 수동 배치 트리거 엔드포인트 (local/dev 전용)
 *
 * 스케줄 시간을 기다리지 않고 즉시 배치를 실행할 수 있다.
 * @Profile("local", "dev") 로 prod 빌드에서는 빈 자체가 등록되지 않는다.
 */
@Slf4j
@Profile({"local", "dev"})
@RestController
@RequiredArgsConstructor
@RequestMapping("/internal/batch")
public class BatchTriggerController {

    private final KeywordCountingScheduler keywordCountingScheduler;
    private final EventBasedCountingScheduler eventBasedCountingScheduler;
    private final KeywordExtractionScheduler keywordExtractionScheduler;
    private final JobLauncher jobLauncher;

    @Qualifier("statsMaterializationJob")
    private final Job statsMaterializationJob;

    /**
     * 정기 카운팅 배치 즉시 실행
     * GET /internal/batch/run-counting
     */
    @GetMapping("/run-counting")
    public String runCounting() {
        keywordCountingScheduler.runRegularCountingJob();
        return "triggered: runRegularCountingJob";
    }

    /**
     * 이벤트 배치 폴링 즉시 실행
     * event 테이블에 진행 중인 이벤트(endsAt - 1시간 <= now <= endsAt)가 있어야 실제로 배치가 실행됨
     * GET /internal/batch/run-event-check
     */
    @GetMapping("/run-event-check")
    public String runEventCheck() {
        eventBasedCountingScheduler.checkAndRunEventBatch();
        return "triggered: checkAndRunEventBatch";
    }

    /**
     * Stats 재계산 배치 즉시 실행
     * GET /internal/batch/run-stats?eventId=1
     *
     * user_stats, target_stats 테이블을 지정한 eventId 기준으로 재계산한다.
     */
    /**
     * 키워드 추출 배치 즉시 실행
     * GET /internal/batch/run-keyword-extraction
     */
    @GetMapping("/run-keyword-extraction")
    public String runKeywordExtraction() {
        keywordExtractionScheduler.runKeywordExtractionJob();
        return "triggered: runKeywordExtractionJob";
    }

    @GetMapping("/run-stats")
    public String runStats(@RequestParam Long eventId) {
        try {
            JobParameters params = new JobParametersBuilder()
                    .addLong("eventId", eventId)
                    .addLong("runTime", System.currentTimeMillis())
                    .toJobParameters();
            jobLauncher.run(statsMaterializationJob, params);
            return "triggered: statsMaterializationJob (eventId=" + eventId + ")";
        } catch (Exception e) {
            log.error("Stats 재계산 배치 수동 트리거 실패: eventId={}", eventId, e);
            return "failed: " + e.getMessage();
        }
    }
}
