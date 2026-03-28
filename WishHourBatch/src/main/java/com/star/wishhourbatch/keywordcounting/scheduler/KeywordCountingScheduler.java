package com.star.wishhourbatch.keywordcounting.scheduler;

import com.star.wishhourbatch.common.entity.BatchCutoffStatus;
import com.star.wishhourbatch.common.repository.BatchCutoffStatusRepository;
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

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 정기 키워드 카운팅 배치 스케줄러
 * - 매일 새벽 2시 KST 실행
 * - cutoff: 실행 시각 기준 N분 전 (파이프라인 여유 시간)
 * - from: DB에 저장된 lastCutoff (없으면 오늘 cutoff - 1일)
 *
 * from = lastCutoff 로 설정하여 정기 배치 ↔ 이벤트 배치 간 구간이 끊기지 않고 연속됨
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class KeywordCountingScheduler {

    private final JobLauncher jobLauncher;

    @Qualifier("keywordCountingJob")
    private final Job keywordCountingJob;

    private final AtomicBoolean isRunning;
    private final BatchCutoffStatusRepository cutoffStatusRepository;

    @Value("${batch.counting.cutoff-minutes:15}")
    private int cutoffMinutes;

    @Scheduled(cron = "${batch.counting.regular.cron:0 0 2 * * *}", zone = "Asia/Seoul")
    public void runRegularCountingJob() {
        if (!isRunning.compareAndSet(false, true)) {
            log.warn("키워드 카운팅 배치가 이미 실행 중입니다. 정기 배치를 건너뜁니다.");
            return;
        }

        try {
            Instant now = Instant.now();
            Instant cutoff = now.minus(cutoffMinutes, ChronoUnit.MINUTES);
            // from = DB에 저장된 마지막 cutoff → 구간 연속 보장
            // 최초 실행(lastCutoff 없음)이면 Instant.EPOCH → 전체 소원 대상
            Instant from = cutoffStatusRepository.findById(BatchCutoffStatus.KEYWORD_COUNTING)
                    .map(BatchCutoffStatus::getLastCutoff)
                    .orElse(Instant.EPOCH);

            JobParameters params = new JobParametersBuilder()
                    .addLong("from", from.toEpochMilli())
                    .addLong("cutoff", cutoff.toEpochMilli())
                    .addLong("runTime", now.toEpochMilli())
                    .toJobParameters();

            log.info("정기 키워드 카운팅 배치 시작: from={}, cutoff={}", from, cutoff);
            jobLauncher.run(keywordCountingJob, params);

            // 성공 후 cutoff를 DB에 저장 (이벤트 배치도 이 값을 from으로 사용)
            saveCutoff(cutoff);
            log.info("정기 키워드 카운팅 배치 완료");

        } catch (Exception e) {
            log.error("정기 키워드 카운팅 배치 실패", e);
        } finally {
            isRunning.set(false);
        }
    }

    private void saveCutoff(Instant cutoff) {
        BatchCutoffStatus status = cutoffStatusRepository
                .findById(BatchCutoffStatus.KEYWORD_COUNTING)
                .orElse(new BatchCutoffStatus(BatchCutoffStatus.KEYWORD_COUNTING, cutoff));
        status.updateLastCutoff(cutoff);
        cutoffStatusRepository.save(status);
    }
}
