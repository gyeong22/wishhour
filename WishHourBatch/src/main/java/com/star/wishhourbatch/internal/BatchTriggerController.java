package com.star.wishhourbatch.internal;

import com.star.wishhourbatch.keywordcounting.scheduler.EventBasedCountingScheduler;
import com.star.wishhourbatch.keywordcounting.scheduler.KeywordCountingScheduler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 수동 배치 트리거 엔드포인트 (local/dev 전용)
 *
 * 스케줄 시간을 기다리지 않고 즉시 배치를 실행할 수 있다.
 * @Profile("local", "dev") 로 prod 빌드에서는 빈 자체가 등록되지 않는다.
 */
@Profile({"local", "dev"})
@RestController
@RequiredArgsConstructor
@RequestMapping("/internal/batch")
public class BatchTriggerController {

    private final KeywordCountingScheduler keywordCountingScheduler;
    private final EventBasedCountingScheduler eventBasedCountingScheduler;

    /**
     * 정기 카운팅 배치 즉시 실행
     * POST /internal/batch/run-counting
     */
    @GetMapping("/run-counting")
    public String runCounting() {
        keywordCountingScheduler.runRegularCountingJob();
        return "triggered: runRegularCountingJob";
    }

    /**
     * 이벤트 배치 폴링 즉시 실행
     * event 테이블에 진행 중인 이벤트(endsAt - 1시간 <= now <= endsAt)가 있어야 실제로 배치가 실행됨
     * POST /internal/batch/run-event-check
     */
    @GetMapping("/run-event-check")
    public String runEventCheck() {
        eventBasedCountingScheduler.checkAndRunEventBatch();
        return "triggered: checkAndRunEventBatch";
    }
}
