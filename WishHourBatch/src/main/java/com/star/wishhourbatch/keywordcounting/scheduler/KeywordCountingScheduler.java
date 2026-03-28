package com.star.wishhourbatch.keywordcounting.scheduler;

import com.star.wishhourbatch.common.entity.BatchCutoffStatus;
import com.star.wishhourbatch.common.repository.BatchCutoffStatusRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.BatchStatus;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobExecution;
import org.springframework.batch.core.JobParameters;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 정기 키워드 카운팅 배치 스케줄러
 * - 매일 새벽 2시 KST 실행
 * - cutoff: 실행 시각 기준 N분 전 (파이프라인 여유 시간)
 * - from: DB에 저장된 lastCutoff (없으면 Instant.EPOCH → 전체 소원 대상)
 *
 * from = lastCutoff 로 설정하여 정기 배치 ↔ 이벤트 배치 간 구간이 끊기지 않고 연속됨
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class KeywordCountingScheduler {

    private static final DateTimeFormatter KST_FMT =
            DateTimeFormatter.ofPattern("MM-dd HH:mm:ss").withZone(ZoneId.of("Asia/Seoul"));

    private static String fmt(Instant instant) {
        return instant + " (" + KST_FMT.format(instant) + " KST)";
    }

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

            Instant startedAt = Instant.now();
            log.info("[정기 배치] 실행 시작: {}", fmt(startedAt));
            log.info("[정기 배치] 집계 대상 소원 구간: {} ~ {}", fmt(from), fmt(cutoff));
            JobExecution execution = jobLauncher.run(keywordCountingJob, params);

            if (execution.getStatus() == BatchStatus.COMPLETED) {
                // 성공 시에만 cutoff 저장 (실패 시 다음 배치가 같은 구간 재처리)
                saveCutoff(cutoff);
                log.info("[정기 배치] 실행 완료: {} (소요: {}초)",
                        fmt(Instant.now()), Duration.between(startedAt, Instant.now()).getSeconds());
            } else {
                log.error("[정기 배치] 실패 상태로 종료: {} — cutoff 미저장, 다음 배치에서 재처리됨", execution.getStatus());
            }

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
