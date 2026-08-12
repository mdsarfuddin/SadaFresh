package com.sadafresh.service;

import com.sadafresh.dto.OrderRequest;
import com.sadafresh.model.*;
import com.sadafresh.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    @Autowired private OrderRepository orderRepository;
    @Autowired private OrderItemRepository orderItemRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private PaymentRepository paymentRepository;
    @Autowired private ProductService productService;

    private static final LocalTime ORDER_CUTOFF = LocalTime.of(19, 30);
    private static final LocalTime PAYMENT_DEADLINE = LocalTime.of(19, 45);

    @Transactional
    public Order placeOrder(Long userId, OrderRequest req) {
        LocalTime now = LocalTime.now();
        if (now.isAfter(ORDER_CUTOFF)) {
            throw new RuntimeException("Order window closed. Please order between 9:30 AM and 7:30 PM.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Order order = new Order();
        order.setUser(user);
        order.setOrderNumber("SF-" + System.currentTimeMillis());
        order.setDeliveryAddress(req.getDeliveryAddress());
        order.setDeliveryArea(req.getDeliveryArea());
        order.setNotes(req.getNotes());
        order.setDeliveryDate(LocalDate.now().plusDays(1));
        order.setStatus(Order.OrderStatus.PENDING);

        BigDecimal total = BigDecimal.ZERO;

        Order savedOrder = orderRepository.save(order);

        for (OrderRequest.OrderItemRequest itemReq : req.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemReq.getProductId()));

            BigDecimal price = productService.getTodayPrice(product);
            BigDecimal qty = BigDecimal.valueOf(itemReq.getQuantity());
            BigDecimal subtotal = price.multiply(qty);

            OrderItem item = new OrderItem();
            item.setOrder(savedOrder);
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setUnit(product.getUnit());
            item.setQuantity(qty);
            item.setPricePerUnit(price);
            item.setSubtotal(subtotal);
            orderItemRepository.save(item);

            total = total.add(subtotal);
        }

        savedOrder.setTotalAmount(total);
        return orderRepository.save(savedOrder);
    }

    @Transactional
    public Order updateOrder(Long orderId, Long userId, OrderRequest req) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Not authorized");
        }
        if (order.getStatus() != Order.OrderStatus.PENDING) {
            throw new RuntimeException("Order is locked and cannot be modified");
        }
        if (LocalTime.now().isAfter(ORDER_CUTOFF)) {
            throw new RuntimeException("Order modification window has closed");
        }

        orderItemRepository.deleteByOrderId(orderId);

        BigDecimal total = BigDecimal.ZERO;
        for (OrderRequest.OrderItemRequest itemReq : req.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            BigDecimal price = productService.getTodayPrice(product);
            BigDecimal qty = BigDecimal.valueOf(itemReq.getQuantity());
            BigDecimal subtotal = price.multiply(qty);

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setUnit(product.getUnit());
            item.setQuantity(qty);
            item.setPricePerUnit(price);
            item.setSubtotal(subtotal);
            orderItemRepository.save(item);

            total = total.add(subtotal);
        }

        order.setTotalAmount(total);
        order.setDeliveryAddress(req.getDeliveryAddress());
        order.setNotes(req.getNotes());
        return orderRepository.save(order);
    }

    public List<Order> getUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Order getOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, Order.OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setStatus(status);
        return orderRepository.save(order);
    }

    // Scheduled job: lock all pending orders at 7:30 PM
    @Scheduled(cron = "0 30 19 * * *")
    @Transactional
    public void lockPendingOrders() {
        List<Order> pending = orderRepository.findByStatus(Order.OrderStatus.PENDING);
        for (Order order : pending) {
            order.setStatus(Order.OrderStatus.LOCKED);
            order.setLockedAt(LocalDateTime.now());

            // Create payment record
            Payment payment = new Payment();
            payment.setOrder(order);
            payment.setUser(order.getUser());
            payment.setAmount(order.getTotalAmount());
            payment.setStatus(Payment.PaymentStatus.PENDING);
            payment.setPaymentDeadline(LocalDateTime.now()
                    .withHour(PAYMENT_DEADLINE.getHour())
                    .withMinute(PAYMENT_DEADLINE.getMinute()));
            paymentRepository.save(payment);

            order.setStatus(Order.OrderStatus.PAYMENT_PENDING);
            orderRepository.save(order);
        }
    }
}
