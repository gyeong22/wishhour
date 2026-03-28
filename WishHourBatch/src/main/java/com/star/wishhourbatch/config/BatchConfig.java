package com.star.wishhourbatch.config;

import org.springframework.batch.core.configuration.annotation.EnableBatchProcessing;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.atomic.AtomicBoolean;

@Configuration
@EnableBatchProcessing
public class BatchConfig {

    /**
     * 정기 배치와 이벤트 배치의 동시 실행을 방지하는 공유 플래그
     * 두 스케줄러가 이 Bean을 주입받아 동시 실행을 막음
     */
    @Bean
    public AtomicBoolean isRunning() {
        return new AtomicBoolean(false);
    }
}
