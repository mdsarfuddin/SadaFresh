package com.sadafresh.controller;

import com.sadafresh.dto.ApiResponse;
import com.sadafresh.model.Feedback;
import com.sadafresh.security.JwtUtil;
import com.sadafresh.service.FeedbackService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedback")
@CrossOrigin
public class FeedbackController {

    @Autowired private FeedbackService feedbackService;
    @Autowired private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<ApiResponse<Feedback>> submitFeedback(
            @RequestBody Map<String, Object> req,
            HttpServletRequest httpReq) {
        try {
            Long userId = extractUserId(httpReq);
            return ResponseEntity.ok(ApiResponse.ok("Thank you for your feedback!",
                    feedbackService.submitFeedback(userId, req)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/public")
    public ResponseEntity<ApiResponse<List<Feedback>>> getPublicFeedback() {
        return ResponseEntity.ok(ApiResponse.ok(feedbackService.getPublicFeedback()));
    }

    @GetMapping("/mine")
    public ResponseEntity<ApiResponse<List<Feedback>>> myFeedback(HttpServletRequest httpReq) {
        Long userId = extractUserId(httpReq);
        return ResponseEntity.ok(ApiResponse.ok(feedbackService.getUserFeedback(userId)));
    }

    private Long extractUserId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
