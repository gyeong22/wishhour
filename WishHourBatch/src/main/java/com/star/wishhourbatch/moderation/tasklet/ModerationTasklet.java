package com.star.wishhourbatch.moderation.tasklet;

import lombok.RequiredArgsConstructor;
import org.springframework.batch.core.StepContribution;
import org.springframework.batch.core.scope.context.ChunkContext;
import org.springframework.batch.core.step.tasklet.Tasklet;
import org.springframework.batch.repeat.RepeatStatus;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ModerationTasklet implements Tasklet {

    // TODO: 욕설 검사할 서비스 불러오기

    @Nullable
    @Override
    public RepeatStatus execute(StepContribution contribution, ChunkContext chunkContext) throws Exception {

        // TODO: 실제 욕설 검사 진행될 메소드 연속 호출

        return RepeatStatus.FINISHED;
    }

}
