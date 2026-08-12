package com.sadafresh.service;

import com.sadafresh.model.Order;
import com.sadafresh.model.Payment;
import com.sadafresh.model.User;
import com.sadafresh.repository.OrderRepository;
import com.sadafresh.repository.PaymentRepository;
import com.sadafresh.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentService {

    @Autowired private PaymentRepository paymentRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private UserRepository userRepository;

    public Payment getPaymentForOrder(Long orderId) {
        return paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment record not found"));
    }

    @Transactional
    public Payment submitPayment(Long orderId, String utrNumber) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment record not found"));

        payment.setUtrNumber(utrNumber);
        payment.setStatus(Payment.PaymentStatus.SUBMITTED);
        return paymentRepository.save(payment);
    }

    // Admin: verify a payment
    @Transactional
    public Payment verifyPayment(Long paymentId, Long adminId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        payment.setStatus(Payment.PaymentStatus.VERIFIED);
        payment.setVerifiedBy(admin);
        payment.setVerifiedAt(LocalDateTime.now());
        paymentRepository.save(payment);

        // Update order status to CONFIRMED
        Order order = payment.getOrder();
        order.setStatus(Order.OrderStatus.CONFIRMED);
        orderRepository.save(order);

        return payment;
    }

    @Transactional
    public Payment rejectPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
        payment.setStatus(Payment.PaymentStatus.FAILED);
        paymentRepository.save(payment);

        Order order = payment.getOrder();
        order.setStatus(Order.OrderStatus.CANCELLED);
        orderRepository.save(order);

        return payment;
    }

    public List<Payment> getPendingVerifications() {
        return paymentRepository.findByStatusOrderByCreatedAtDesc(Payment.PaymentStatus.SUBMITTED);
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }
}
