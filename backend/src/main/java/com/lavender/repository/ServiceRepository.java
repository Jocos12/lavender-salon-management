package com.lavender.repository;

import com.lavender.entity.SalonService;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceRepository extends JpaRepository<SalonService, Long> {

    List<SalonService> findByCategory(String category);

    List<SalonService> findByCategoryOrderByPriceAsc(String category);
}
