package com.star.wishhourbe.wish.dto;

public final class WishPreviewFormatter {
    private static final int PREVIEW_MAX_LENGTH = 50;

    private WishPreviewFormatter() {
    }

    public static String buildPreview(String content) {
        if (content.length() <= PREVIEW_MAX_LENGTH) {
            return content;
        }
        return content.substring(0, PREVIEW_MAX_LENGTH) + "...";
    }
}
