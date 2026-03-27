package com.star.wishhourbatch.cursor.init;

import com.star.wishhourbatch.cursor.entity.BatchCursor;
import com.star.wishhourbatch.cursor.repository.BatchCursorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BatchCursorInitializer implements CommandLineRunner {

    private static final String MODERATION_JOB_NAME = "moderationJob";

    private final BatchCursorRepository batchCursorRepository;

    @Override
    public void run(String... args) {
        batchCursorRepository.findById(MODERATION_JOB_NAME)
                .orElseGet(() -> batchCursorRepository.save(new BatchCursor(MODERATION_JOB_NAME, 0L)));
    }
}
