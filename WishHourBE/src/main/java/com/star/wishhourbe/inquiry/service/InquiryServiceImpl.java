package com.star.wishhourbe.inquiry.service;

import com.star.wishhourbe.inquiry.dto.InquiryCreateRequest;
import com.star.wishhourbe.inquiry.dto.InquiryCreateResponse;
import com.star.wishhourbe.inquiry.entity.Inquiry;
import com.star.wishhourbe.inquiry.repository.InquiryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InquiryServiceImpl implements InquiryService{
    private final InquiryRepository inquiryRepository;

    @Override
    @Transactional
    public InquiryCreateResponse createInquiry(Long userId, InquiryCreateRequest request) {
        String normalizedContent = request.content().trim();
        String normalizedEmail = normalizeEmail(request.email());

        Inquiry inquiry = Inquiry.create(userId, normalizedContent, normalizedEmail);
        Inquiry saveInquiry = inquiryRepository.save(inquiry);

        return InquiryCreateResponse.from(saveInquiry);
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return email.trim();
    }
}
