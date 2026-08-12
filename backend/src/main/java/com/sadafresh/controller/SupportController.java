package com.sadafresh.controller;

import com.sadafresh.dto.ApiResponse;
import com.sadafresh.model.SupportTicket;
import com.sadafresh.security.JwtUtil;
import com.sadafresh.service.SupportService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/support")
@CrossOrigin
public class SupportController {

    @Autowired private SupportService supportService;
    @Autowired private JwtUtil jwtUtil;

    @PostMapping("/tickets")
    public ResponseEntity<ApiResponse<SupportTicket>> createTicket(
            @RequestBody Map<String, Object> req,
            HttpServletRequest httpReq) {
        try {
            Long userId = extractUserId(httpReq);
            SupportTicket ticket = supportService.createTicket(userId, req);
            return ResponseEntity.ok(ApiResponse.ok("Support ticket created: " + ticket.getTicketNumber(), ticket));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/tickets/mine")
    public ResponseEntity<ApiResponse<List<SupportTicket>>> myTickets(HttpServletRequest httpReq) {
        Long userId = extractUserId(httpReq);
        return ResponseEntity.ok(ApiResponse.ok(supportService.getUserTickets(userId)));
    }

    private Long extractUserId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
