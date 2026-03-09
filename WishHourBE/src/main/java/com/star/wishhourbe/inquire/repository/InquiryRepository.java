package com.star.wishhourbe.inquire.repository;

import com.star.wishhourbe.inquire.entity.Inquiry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InquiryRepository extends JpaRepository<Inquiry, Long> {

}
