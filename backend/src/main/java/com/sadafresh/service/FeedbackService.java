package com.sadafresh.service;

import com.sadafresh.model.Feedback;
import com.sadafresh.model.Order;
import com.sadafresh.model.User;
import com.sadafresh.repository.FeedbackRepository;
import com.sadafresh.repository.OrderRepository;
import com.sadafresh.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class FeedbackService {

    @Autowired private FeedbackRepository feedbackRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private OrderRepository orderRepository;

    public Feedback submitFeedback(Long userId, Map<String, Object> req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Feedback feedback = new Feedback();
        feedback.setUser(user);
        feedback.setRating((Integer) req.get("rating"));
        feedback.setFreshnessRating((Integer) req.get("freshnessRating"));
        feedback.setDeliveryRating((Integer) req.get("deliveryRating"));
        feedback.setComment((String) req.get("comment"));

        if (req.get("orderId") != null) {
            Long orderId = Long.valueOf(req.get("orderId").toString());
            orderRepository.findById(orderId).ifPresent(feedback::setOrder);
        }

        return feedbackRepository.save(feedback);
    }

    public List<Feedback> getAllFeedback() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Feedback> getPublicFeedback() {
        return feedbackRepository.findByIsPublicTrue();
    }

    public List<Feedback> getUserFeedback(Long userId) {
        return feedbackRepository.findByUserId(userId);
    }

    public Feedback addAdminReply(Long feedbackId, String reply) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new RuntimeException("Feedback not found"));
        feedback.setAdminReply(reply);
        feedback.setIsPublic(true);
        return feedbackRepository.save(feedback);
    }
}
