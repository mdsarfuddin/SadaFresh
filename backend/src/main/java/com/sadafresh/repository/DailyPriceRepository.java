package com.sadafresh.repository;

import com.sadafresh.model.DailyPrice;
import com.sadafresh.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.Optional;
import java.util.List;

@Repository
public interface DailyPriceRepository extends JpaRepository<DailyPrice, Long> {
    Optional<DailyPrice> findByProductAndDate(Product product, LocalDate date);
    List<DailyPrice> findByDate(LocalDate date);
    Optional<DailyPrice> findByProductIdAndDate(Long productId, LocalDate date);
}
