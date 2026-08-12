package com.sadafresh.controller;

import com.sadafresh.dto.ApiResponse;
import com.sadafresh.model.User;
import com.sadafresh.repository.UserRepository;
import com.sadafresh.security.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin
public class UserController {

    @Autowired private UserRepository userRepository;
    @Autowired private JwtUtil jwtUtil;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<User>> getProfile(HttpServletRequest req) {
        try {
            Long userId = extractUserId(req);
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            return ResponseEntity.ok(ApiResponse.ok(user));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<User>> updateProfile(
            @RequestBody Map<String, String> body, HttpServletRequest req) {
        try {
            Long userId = extractUserId(req);
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            if (body.get("name") != null) user.setName(body.get("name"));
            if (body.get("address") != null) user.setAddress(body.get("address"));
            if (body.get("area") != null) user.setArea(body.get("area"));
            return ResponseEntity.ok(ApiResponse.ok("Profile updated", userRepository.save(user)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    private Long extractUserId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
