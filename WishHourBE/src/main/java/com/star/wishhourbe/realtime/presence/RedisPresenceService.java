package com.star.wishhourbe.realtime.presence;

import com.star.wishhourbe.redis.service.RedisService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RedisPresenceService implements PresenceService {
    private static final Duration CONNECTION_TTL = Duration.ofSeconds(30);

    private final RedisService redisService;
    private final PresenceKeyFactory presenceKeyFactory;

    @Override
    public String register(String instanceId, String channel, String clientId, String emitterId) {
        String normalizedClientId = (clientId == null || clientId.isBlank()) ? emitterId : clientId;
        String connectionId = "v2|" + instanceId + "|" + channel + "|" + normalizedClientId + "|" + emitterId;
        String connectionKey = presenceKeyFactory.connectionKey(connectionId);
        String channelKey = presenceKeyFactory.channelKey(channel);

        redisService.save(connectionKey, "1", ttl());
        redisService.addToSet(channelKey, connectionId);
        return connectionId;
    }

    @Override
    public void refresh(String connectionId) {
        redisService.expire(presenceKeyFactory.connectionKey(connectionId), ttl());
    }

    @Override
    public void unregister(String channel, String connectionId) {
        redisService.delete(presenceKeyFactory.connectionKey(connectionId));
        redisService.removeFromSet(presenceKeyFactory.channelKey(channel), connectionId);
    }

    @Override
    public long countActive(String channel) {
        String channelKey = presenceKeyFactory.channelKey(channel);
        Set<String> connectionIds = redisService.getSetMembers(channelKey);
        if (connectionIds.isEmpty()) {
            return 0L;
        }

        Set<String> activeClients = new HashSet<>();
        List<String> stale = new ArrayList<>();

        for (String connectionId : connectionIds) {
            String connectionKey = presenceKeyFactory.connectionKey(connectionId);
            if (redisService.exists(connectionKey)) {
                activeClients.add(extractClientId(connectionId));
            } else {
                stale.add(connectionId);
            }
        }

        if (!stale.isEmpty()) {
            redisService.removeFromSet(channelKey, stale.toArray(new String[0]));
        }

        return activeClients.size();
    }

    private String extractClientId(String connectionId) {
        if (connectionId == null || connectionId.isBlank()) {
            return "";
        }
        if (connectionId.startsWith("v2|")) {
            String[] parts = connectionId.split("\\|", 5);
            if (parts.length >= 4) {
                return parts[3];
            }
        }
        // Backward compatibility for old connection IDs.
        return connectionId;
    }

    private Duration ttl() {
        return CONNECTION_TTL;
    }
}
