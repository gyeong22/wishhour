package com.star.wishhourbatch.keywordcounting.scheduler;

import com.star.wishhourbatch.common.dto.EventRow;
import com.star.wishhourbatch.common.entity.BatchCountingStatus;
import com.star.wishhourbatch.common.entity.BatchCutoffStatus;
import com.star.wishhourbatch.common.repository.BatchCountingStatusRepository;
import com.star.wishhourbatch.common.repository.BatchCutoffStatusRepository;
import com.star.wishhourbatch.common.repository.EventJdbcRepository;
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
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 어스아워 이벤트 기반 키워드 카운팅 배치 스케줄러
 *
 * 실행 전략 (이벤트 중 최대 2회):
 * - 1회차: 이벤트 시작 감지 직후 즉시 실행 (runCount=0)
 * - 2회차: 1회차 후 SECOND_RUN_DELAY_MINUTES 경과 후 실행 (runCount=1)
 * - 2회차 완료 후 statsMaterializationJob 실행 → readyForPublic=true 마킹
 *
 * 중복 집계 방지:
 * - from = BatchCutoffStatus.lastCutoff (정기 배치 포함 전체 마지막 cutoff)
 * - 정기 배치 ↔ 이벤트 1회차, 이벤트 1회차 ↔ 2회차 모두 구간이 연속 보장됨
 *
 * BatchCountingStatus.lastCountedAt → 15분 딜레이 체크 전용 (from 계산과 분리)
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class EventBasedCountingScheduler {

    private static final DateTimeFormatter KST_FMT =
            DateTimeFormatter.ofPattern("MM-dd HH:mm:ss").withZone(ZoneId.of("Asia/Seoul"));

    private static String fmt(Instant instant) {
        return instant + " (" + KST_FMT.format(instant) + " KST)";
    }

    private static final int MAX_RUN_COUNT = 2;
    private static final int SECOND_RUN_DELAY_MINUTES = 15;

    private final JobLauncher jobLauncher;

    @Qualifier("keywordCountingJob")
    private final Job keywordCountingJob;

    @Qualifier("statsMaterializationJob")
    private final Job statsMaterializationJob;

    private final EventJdbcRepository eventRepository;
    private final BatchCountingStatusRepository statusRepository;
    private final BatchCutoffStatusRepository cutoffStatusRepository;
    private final AtomicBoolean isRunning;

    @Value("${batch.counting.cutoff-minutes:15}")
    private int cutoffMinutes;

    @Scheduled(fixedDelay = 300_000, initialDelay = 60_000)
    public void checkAndRunEventBatch() {
        Instant now = Instant.now();
        List<EventRow> ongoingEvents = eventRepository.findOngoingEvents(now);

        for (EventRow event : ongoingEvents) {
            BatchCountingStatus status = statusRepository.findByEventId(event.eventId())
                    .orElseGet(() -> {
                        BatchCountingStatus newStatus = BatchCountingStatus.builder()
                                .eventId(event.eventId())
                                .build();
                        return statusRepository.save(newStatus);
                    });

            if (status.getRunCount() >= MAX_RUN_COUNT) {
                continue; // 이미 2회 완료
            }

            if (status.getRunCount() == 1) {
                // 1회차 실행 후 15분이 지나지 않으면 대기 (lastCountedAt = 실행 시각 기준)
                Instant secondRunAvailableAt = status.getLastCountedAt()
                        .plus(SECOND_RUN_DELAY_MINUTES, ChronoUnit.MINUTES);
                if (now.isBefore(secondRunAvailableAt)) {
                    continue;
                }
            }

            runEventBatch(event, status, now);
        }
    }

    private void runEventBatch(EventRow event, BatchCountingStatus status, Instant now) {
        if (!isRunning.compareAndSet(false, true)) {
            log.warn("키워드 카운팅 배치가 이미 실행 중입니다. 이벤트 배치를 건너뜁니다. eventId={}", event.eventId());
            return;
        }

        try {
            Instant cutoff = now.minus(cutoffMinutes, ChronoUnit.MINUTES);
            // from = DB의 lastCutoff → 정기 배치 포함 전체 마지막 cutoff부터 집계
            // 최초 실행(lastCutoff 없음)이면 Instant.EPOCH → 전체 소원 대상
            Instant from = cutoffStatusRepository.findById(BatchCutoffStatus.KEYWORD_COUNTING)
                    .map(BatchCutoffStatus::getLastCutoff)
                    .orElse(Instant.EPOCH);

            JobParameters countingParams = new JobParametersBuilder()
                    .addLong("from", from.toEpochMilli())
                    .addLong("cutoff", cutoff.toEpochMilli())
                    .addLong("runTime", now.toEpochMilli())
                    .toJobParameters();

            int runNumber = status.getRunCount() + 1;
            Instant startedAt = Instant.now();
            log.info("[이벤트 배치 {}회차] 실행 시작: {} (eventId={})",
                    runNumber, fmt(startedAt), event.eventId());
            log.info("[이벤트 배치 {}회차] 집계 대상 소원 구간: {} ~ {}",
                    runNumber, fmt(from), fmt(cutoff));
            JobExecution execution = jobLauncher.run(keywordCountingJob, countingParams);

            if (execution.getStatus() != BatchStatus.COMPLETED) {
                log.error("[이벤트 배치 {}회차] 실패 상태로 종료: {} — cutoff 미저장, 재처리 가능 (eventId={})",
                        runNumber, execution.getStatus(), event.eventId());
                return;
            }

            // 성공 후 cutoff를 DB에 저장 (다음 배치의 from 기준)
            saveCutoff(cutoff);

            // lastCountedAt = 실행 시각 (15분 딜레이 체크 전용)
            status.incrementRun();

            // 2회차 완료 시 Stats 재계산 후 공개 마킹
            if (status.getRunCount() >= MAX_RUN_COUNT) {
                runStatsMaterialization(event, now);
                status.markReadyForPublic();
                log.info("어스아워 카운팅 + Stats 재계산 완료, 공개 준비됨: eventId={}", event.eventId());
            }

            statusRepository.save(status);
            log.info("[이벤트 배치 {}회차] 실행 완료: {} (소요: {}초, eventId={})",
                    runNumber, fmt(Instant.now()),
                    Duration.between(startedAt, Instant.now()).getSeconds(), event.eventId());

        } catch (Exception e) {
            log.error("이벤트 배치 실패: eventId={}", event.eventId(), e);
        } finally {
            isRunning.set(false);
        }
    }

    private void runStatsMaterialization(EventRow event, Instant now) throws Exception {
        JobParameters statsParams = new JobParametersBuilder()
                .addLong("eventId", event.eventId())
                .addLong("runTime", now.toEpochMilli())
                .toJobParameters();

        log.info("Stats 재계산 시작: eventId={}", event.eventId());
        jobLauncher.run(statsMaterializationJob, statsParams);
        log.info("Stats 재계산 완료: eventId={}", event.eventId());
    }

    private void saveCutoff(Instant cutoff) {
        BatchCutoffStatus cutoffStatus = cutoffStatusRepository
                .findById(BatchCutoffStatus.KEYWORD_COUNTING)
                .orElse(new BatchCutoffStatus(BatchCutoffStatus.KEYWORD_COUNTING, cutoff));
        cutoffStatus.updateLastCutoff(cutoff);
        cutoffStatusRepository.save(cutoffStatus);
    }
}
