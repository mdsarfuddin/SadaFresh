package com.sadafresh.controller;

import com.sadafresh.dto.ApiResponse;
import com.sadafresh.dto.OrderRequest;
import com.sadafresh.model.Order;
import com.sadafresh.security.JwtUtil;
import com.sadafresh.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin
public class OrderController {

    @Autowired private OrderService orderService;
    @Autowired private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<ApiResponse<Order>> placeOrder(
            @Valid @RequestBody OrderRequest req,
            HttpServletRequest httpReq) {
        try {
            Long userId = extractUserId(httpReq);
            Order order = orderService.placeOrder(userId, req);
            return ResponseEntity.ok(ApiResponse.ok("Order placed successfully", order));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{orderId}")
    public ResponseEntity<ApiResponse<Order>> updateOrder(
            @PathVariable Long orderId,
            @Valid @RequestBody OrderRequest req,
            HttpServletRequest httpReq) {
        try {
            Long userId = extractUserId(httpReq);
            Order order = orderService.updateOrder(orderId, userId, req);
            return ResponseEntity.ok(ApiResponse.ok("Order updated", order));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Order>>> myOrders(HttpServletRequest httpReq) {
        Long userId = extractUserId(httpReq);
        return ResponseEntity.ok(ApiResponse.ok(orderService.getUserOrders(userId)));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResponse<Order>> getOrder(
            @PathVariable Long orderId,
            HttpServletRequest httpReq) {
        try {
            Order order = orderService.getOrderById(orderId);
            return ResponseEntity.ok(ApiResponse.ok(order));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    private Long extractUserId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
