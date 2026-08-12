package com.sadafresh.controller;

import com.sadafresh.dto.ApiResponse;
import com.sadafresh.model.*;
import com.sadafresh.repository.*;
import com.sadafresh.security.JwtUtil;
import com.sadafresh.service.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired private ProductService productService;
    @Autowired private OrderService orderService;
    @Autowired private PaymentService paymentService;
    @Autowired private FeedbackService feedbackService;
    @Autowired private SupportService supportService;
    @Autowired private UserRepository userRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private DeliveryRepository deliveryRepository;
    @Autowired private JwtUtil jwtUtil;

    // === Dashboard ===
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalOrders", orderRepository.count());
        stats.put("pendingOrders", orderRepository.countByStatus(Order.OrderStatus.PENDING));
        stats.put("confirmedOrders", orderRepository.countByStatus(Order.OrderStatus.CONFIRMED));
        stats.put("deliveredOrders", orderRepository.countByStatus(Order.OrderStatus.DELIVERED));
        stats.put("totalCustomers", userRepository.findByRole(User.Role.CUSTOMER).size());
        stats.put("totalProducts", productRepository.count());
        stats.put("pendingPayments", paymentService.getPendingVerifications().size());
        Double todayRevenue = orderRepository.sumRevenueByDate(LocalDate.now());
        stats.put("todayRevenue", todayRevenue != null ? todayRevenue : 0.0);
        return ResponseEntity.ok(ApiResponse.ok(stats));
    }

    // === Product Management ===
    @GetMapping("/products")
    public ResponseEntity<ApiResponse<?>> getAllProducts() {
        return ResponseEntity.ok(ApiResponse.ok(productRepository.findAll()));
    }

    @PostMapping("/products")
    public ResponseEntity<ApiResponse<Product>> createProduct(@RequestBody Map<String, Object> req) {
        try {
            Product product = new Product();
            product.setName((String) req.get("name"));
            product.setDescription((String) req.get("description"));
            product.setUnit((String) req.get("unit"));
            product.setPricePerUnit(new BigDecimal(req.get("price").toString()));
            product.setStockQuantity(new BigDecimal(req.get("stock").toString()));
            product.setIsAvailable(true);

            if (req.get("categoryId") != null) {
                Long catId = Long.valueOf(req.get("categoryId").toString());
                categoryRepository.findById(catId).ifPresent(product::setCategory);
            }

            return ResponseEntity.ok(ApiResponse.ok("Product created",
                    productRepository.save(product)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ApiResponse<?>> updateProduct(
            @PathVariable Long id, @RequestBody Map<String, Object> req) {
        try {
            Product product = productRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Product not found"));
            if (req.get("name") != null) product.setName((String) req.get("name"));
            if (req.get("description") != null) product.setDescription((String) req.get("description"));
            if (req.get("price") != null) product.setPricePerUnit(new BigDecimal(req.get("price").toString()));
            if (req.get("unit") != null) product.setUnit((String) req.get("unit"));
            if (req.get("stock") != null) product.setStockQuantity(new BigDecimal(req.get("stock").toString()));
            if (req.get("isAvailable") != null) product.setIsAvailable((Boolean) req.get("isAvailable"));
            return ResponseEntity.ok(ApiResponse.ok("Product updated", productRepository.save(product)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PatchMapping("/products/{id}/price")
    public ResponseEntity<ApiResponse<?>> setDailyPrice(
            @PathVariable Long id,
            @RequestBody Map<String, Object> req,
            HttpServletRequest httpReq) {
        try {
            Long adminId = extractUserId(httpReq);
            BigDecimal price = new BigDecimal(req.get("price").toString());
            productService.setDailyPrice(id, price, adminId);
            return ResponseEntity.ok(ApiResponse.ok("Daily price updated", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // === Order Management ===
    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<?>> getAllOrders(
            @RequestParam(required = false) String status) {
        if (status != null) {
            try {
                Order.OrderStatus orderStatus = Order.OrderStatus.valueOf(status.toUpperCase());
                return ResponseEntity.ok(ApiResponse.ok(
                        orderRepository.findByStatusOrderByCreatedAtDesc(orderStatus)));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Invalid status"));
            }
        }
        return ResponseEntity.ok(ApiResponse.ok(orderService.getAllOrders()));
    }

    @PatchMapping("/orders/{id}/status")
    public ResponseEntity<ApiResponse<Order>> updateOrderStatus(
            @PathVariable Long id, @RequestBody Map<String, String> req) {
        try {
            Order.OrderStatus status = Order.OrderStatus.valueOf(req.get("status").toUpperCase());
            return ResponseEntity.ok(ApiResponse.ok("Status updated",
                    orderService.updateOrderStatus(id, status)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // === Payment Management ===
    @GetMapping("/payments")
    public ResponseEntity<ApiResponse<?>> getAllPayments() {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.getAllPayments()));
    }

    @GetMapping("/payments/pending")
    public ResponseEntity<ApiResponse<?>> getPendingPayments() {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.getPendingVerifications()));
    }

    @PostMapping("/payments/{id}/verify")
    public ResponseEntity<ApiResponse<Payment>> verifyPayment(
            @PathVariable Long id, HttpServletRequest httpReq) {
        try {
            Long adminId = extractUserId(httpReq);
            return ResponseEntity.ok(ApiResponse.ok("Payment verified",
                    paymentService.verifyPayment(id, adminId)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/payments/{id}/reject")
    public ResponseEntity<ApiResponse<Payment>> rejectPayment(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Payment rejected",
                    paymentService.rejectPayment(id)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // === Customer Management ===
    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<?>> getCustomers() {
        return ResponseEntity.ok(ApiResponse.ok(userRepository.findByRole(User.Role.CUSTOMER)));
    }

    @PatchMapping("/customers/{id}/status")
    public ResponseEntity<ApiResponse<?>> toggleCustomerStatus(@PathVariable Long id) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            user.setIsActive(!user.getIsActive());
            return ResponseEntity.ok(ApiResponse.ok("Status updated", userRepository.save(user)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // === Feedback Management ===
    @GetMapping("/feedback")
    public ResponseEntity<ApiResponse<?>> getAllFeedback() {
        return ResponseEntity.ok(ApiResponse.ok(feedbackService.getAllFeedback()));
    }

    @PostMapping("/feedback/{id}/reply")
    public ResponseEntity<ApiResponse<?>> replyToFeedback(
            @PathVariable Long id, @RequestBody Map<String, String> req) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Reply added",
                    feedbackService.addAdminReply(id, req.get("reply"))));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // === Support Tickets ===
    @GetMapping("/tickets")
    public ResponseEntity<ApiResponse<?>> getAllTickets() {
        return ResponseEntity.ok(ApiResponse.ok(supportService.getAllTickets()));
    }

    @PatchMapping("/tickets/{id}")
    public ResponseEntity<ApiResponse<?>> updateTicket(
            @PathVariable Long id, @RequestBody Map<String, String> req) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Ticket updated",
                    supportService.updateTicket(id, req.get("status"), req.get("adminNotes"))));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // === Delivery Management ===
    @GetMapping("/deliveries")
    public ResponseEntity<ApiResponse<?>> getDeliveries() {
        return ResponseEntity.ok(ApiResponse.ok(deliveryRepository.findAll()));
    }

    @PostMapping("/deliveries")
    public ResponseEntity<ApiResponse<?>> assignDelivery(@RequestBody Map<String, Object> req) {
        try {
            Long orderId = Long.valueOf(req.get("orderId").toString());
            Order order = orderRepository.findById(orderId)
                    .orElseThrow(() -> new RuntimeException("Order not found"));

            Delivery delivery = deliveryRepository.findByOrderId(orderId).orElse(new Delivery());
            delivery.setOrder(order);
            delivery.setDeliveryPersonName((String) req.get("personName"));
            delivery.setDeliveryPersonPhone((String) req.get("personPhone"));
            delivery.setStatus(Delivery.DeliveryStatus.ASSIGNED);
            return ResponseEntity.ok(ApiResponse.ok("Delivery assigned", deliveryRepository.save(delivery)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // === Categories ===
    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<?>> getCategories() {
        return ResponseEntity.ok(ApiResponse.ok(categoryRepository.findAllByOrderBySortOrderAsc()));
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<?>> createCategory(@RequestBody Map<String, Object> req) {
        Category cat = new Category();
        cat.setName((String) req.get("name"));
        cat.setDescription((String) req.get("description"));
        cat.setSortOrder(req.get("sortOrder") != null ? (Integer) req.get("sortOrder") : 0);
        return ResponseEntity.ok(ApiResponse.ok("Category created", categoryRepository.save(cat)));
    }

    private Long extractUserId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
