package com.sadafresh.controller;

import com.sadafresh.dto.ApiResponse;
import com.sadafresh.model.Payment;
import com.sadafresh.security.JwtUtil;
import com.sadafresh.service.PaymentService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin
public class PaymentController {

    @Autowired private PaymentService paymentService;
    @Autowired private JwtUtil jwtUtil;

    @GetMapping("/order/{orderId}")
    public ResponseEntity<ApiResponse<Payment>> getPayment(@PathVariable Long orderId) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(paymentService.getPaymentForOrder(orderId)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/order/{orderId}/submit")
    public ResponseEntity<ApiResponse<Payment>> submitPayment(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> body) {
        try {
            Payment payment = paymentService.submitPayment(orderId, body.get("utrNumber"));
            return ResponseEntity.ok(ApiResponse.ok("Payment submitted for verification", payment));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    private Long extractUserId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
