package com.sadafresh.repository;

import com.sadafresh.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByOrderId(Long orderId);
    List<Payment> findByStatus(Payment.PaymentStatus status);
    List<Payment> findByUserId(Long userId);
    List<Payment> findByStatusOrderByCreatedAtDesc(Payment.PaymentStatus status);
}
