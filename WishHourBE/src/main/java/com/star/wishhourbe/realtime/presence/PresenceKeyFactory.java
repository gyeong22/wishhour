package com.star.wishhourbe.realtime.presence;

import org.springframework.stereotype.Component;

@Component
public class PresenceKeyFactory {

    public String connectionKey(String connectionId) {
        return "presence:conn:" + connectionId;
    }

    public String channelKey(String channel) {
        return "presence:channel:" + channel;
    }

}
