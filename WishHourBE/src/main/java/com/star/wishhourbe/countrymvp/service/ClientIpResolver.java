package com.star.wishhourbe.countrymvp.service;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Resolves client IP with proxy-aware headers.
 */
@Component
public class ClientIpResolver {

    private static final List<String> HEADER_CANDIDATES = List.of(
            "X-Forwarded-For",
            "X-Real-IP",
            "CF-Connecting-IP",
            "True-Client-IP"
    );

    public String resolveClientIp(HttpServletRequest request) {
        for (String header : HEADER_CANDIDATES) {
            String value = request.getHeader(header);
            String parsed = parseFromHeader(value);
            if (parsed != null) {
                return parsed;
            }
        }
        return sanitizeIp(request.getRemoteAddr());
    }

    private String parseFromHeader(String rawValue) {
        if (rawValue == null || rawValue.isBlank()) {
            return null;
        }
        String[] tokens = rawValue.split(",");
        for (String token : tokens) {
            String ip = sanitizeIp(token);
            if (ip != null) {
                return ip;
            }
        }
        return null;
    }

    private String sanitizeIp(String token) {
        if (token == null) {
            return null;
        }
        String ip = token.trim().replace("\"", "");
        if (ip.isBlank() || "unknown".equalsIgnoreCase(ip)) {
            return null;
        }

        if (ip.startsWith("[") && ip.contains("]")) {
            int endIdx = ip.indexOf(']');
            ip = ip.substring(1, endIdx);
        } else if (ip.contains(".") && ip.contains(":")) {
            int idx = ip.lastIndexOf(':');
            String hostPart = ip.substring(0, idx);
            String portPart = ip.substring(idx + 1);
            if (portPart.matches("\\d+")) {
                ip = hostPart;
            }
        }

        return ip;
    }
}

