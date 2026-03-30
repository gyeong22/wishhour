package com.star.wishhourbe.sharelink.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.event.entity.Event;
import com.star.wishhourbe.event.repository.EventRepository;
import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.repository.UserRepository;
import com.star.wishhourbe.sharelink.dto.ShareLinkCreateResponse;
import com.star.wishhourbe.sharelink.dto.ShareLinkDetailResponse;
import com.star.wishhourbe.sharelink.entity.ShareLink;
import com.star.wishhourbe.sharelink.repository.ShareLinkRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
@Transactional
public class ShareLinkServiceImpl implements ShareLinkService {

    private final ShareLinkRepository shareLinkRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    // TODO: properties 값으로 바꾸기(배포 전)
    @Value("${app.share-link.base-url:http://localhost:5173}")
    private String shareLinkBaseUrl;

    @Override
    @Transactional
    public ShareLinkCreateResponse createShareLink(Long eventId, Long userId) {
        if(userId == null) throw new CustomException(ErrorCode.UNAUTHORIZED);

        log.info("-----------------service shareLink userId: {}", userId);
        log.info("-----------------service shareLink eventId: {}", eventId);

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new CustomException(ErrorCode.EVENT_NOT_FOUND));

        log.info("-----------------service shareLink eventName: {}", event.getName());

        // 이미 있는지 확인, 있으면 그거 보내주기
        ShareLink existingShareLink = shareLinkRepository.findByUserIdAndEventId(userId, eventId)
                .orElse(null);


        if(existingShareLink != null) {
            log.info("-----------------service shareLink Name: {}", existingShareLink.getToken());
            return createResponse(existingShareLink);
        }

        String token = generateToken();

        ShareLink shareLink = ShareLink.builder()
                .token(token)
                .expireAt(event.getEndsAt())
                .userId(userId)
                .eventId(eventId)
                .build();

        ShareLink savedShareLink = shareLinkRepository.save(shareLink);
        log.info("-----------------service made shareLink Name: {}", savedShareLink.getToken());

        return createResponse(savedShareLink);

    }

    private ShareLinkCreateResponse createResponse(ShareLink shareLink) {
        return ShareLinkCreateResponse.builder()
                .shareLinkId(shareLink.getId())
                .eventId(shareLink.getEventId())
                .userId(shareLink.getUserId())
                .token(shareLink.getToken())
                .shareUrl(buildShareUrl(shareLink.getToken()))
                .expireAt(shareLink.getExpireAt())
                .isActive(shareLink.isActive())
                .build();
    }

    private String buildShareUrl(String token) {
        return shareLinkBaseUrl + "/w/" + token; // 프론트 url과 api url을 분리하기 위함
    }

    @Override
    public ShareLinkDetailResponse getShareLink(String token) {
        ShareLink shareLink = shareLinkRepository.findByToken(token)
                .orElseThrow(() -> new CustomException(ErrorCode.SHARE_LINK_NOT_FOUND));

        boolean expired = shareLink.getExpireAt().isBefore(Instant.now());

        // TODO 유저 닉네임 때문에 유저 객체 찾으러 디비 들어갔다 나오는 게 비효율이므로, 링크 뒤에 붙이던지 해서 개선 가능
        User user = userRepository.findById(shareLink.getUserId())
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        return ShareLinkDetailResponse.builder()
                .shareLinkId(shareLink.getId())
                .eventId(shareLink.getEventId())
                .userId(shareLink.getUserId())
                .nickname(user.getNickname())
                .token(shareLink.getToken())
                .shareUrl(buildShareUrl(shareLink.getToken()))
                .expireAt(shareLink.getExpireAt())
                .isActive(shareLink.isActive())
                .expired(expired)
                .build();
    }


    // 토큰 만들기
    private String generateToken() {
        return UUID.randomUUID()
                .toString()
                .replace("-", "")
                .substring(0, 12);
    }
}
