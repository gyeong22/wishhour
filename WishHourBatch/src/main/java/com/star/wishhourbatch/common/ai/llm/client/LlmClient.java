package com.star.wishhourbatch.common.ai.llm.client;

import com.star.wishhourbatch.common.ai.llm.dto.LlmMessage;

import java.util.List;

public interface LlmClient {
    String chat(List<LlmMessage> messages, String model);
}
