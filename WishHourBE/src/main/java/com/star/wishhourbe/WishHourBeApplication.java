package com.star.wishhourbe;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@EnableJpaAuditing
@SpringBootApplication
public class WishHourBeApplication {

    public static void main(String[] args) {
        SpringApplication.run(WishHourBeApplication.class, args);
    }

}
