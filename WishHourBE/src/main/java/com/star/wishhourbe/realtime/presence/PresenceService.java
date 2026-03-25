package com.star.wishhourbe.realtime.presence;

public interface PresenceService {

    String register(String instanceId, String channel, String clientId, String emitterId);

    void refresh(String connectionId);

    void unregister(String channel, String connectionId);

    long countActive(String channel);
}
