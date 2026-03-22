package com.star.wishhourbe.global.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;

@Configuration
public class GmsConfig {
    @Bean(name="gmsRestTemplate")
    public RestTemplate gmsRestTemplate(@Value("${gms.api-key}") String apiKey) {
        RestTemplate rt = new RestTemplate();

        rt.getMessageConverters().removeIf(c -> c instanceof org.springframework.http.converter.StringHttpMessageConverter);
        rt.getMessageConverters().add(0, new org.springframework.http.converter.StringHttpMessageConverter(StandardCharsets.UTF_8));

        rt.getInterceptors().add((req, body, ex) -> {
            req.getHeaders().setContentType(new MediaType("application", "json", StandardCharsets.UTF_8));
            req.getHeaders().setBearerAuth(apiKey);
            return ex.execute(req, body);
        });

        return rt;
    }
}
