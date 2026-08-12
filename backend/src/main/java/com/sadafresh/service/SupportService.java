package com.sadafresh.service;

import com.sadafresh.model.SupportTicket;
import com.sadafresh.model.User;
import com.sadafresh.repository.OrderRepository;
import com.sadafresh.repository.SupportTicketRepository;
import com.sadafresh.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class SupportService {

    @Autowired private SupportTicketRepository ticketRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private OrderRepository orderRepository;

    public SupportTicket createTicket(Long userId, Map<String, Object> req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SupportTicket ticket = new SupportTicket();
        ticket.setUser(user);
        ticket.setTicketNumber("TKT-" + System.currentTimeMillis());
        ticket.setType(SupportTicket.TicketType.valueOf((String) req.get("type")));
        ticket.setSubject((String) req.get("subject"));
        ticket.setDescription((String) req.get("description"));

        if (req.get("orderId") != null) {
            Long orderId = Long.valueOf(req.get("orderId").toString());
            orderRepository.findById(orderId).ifPresent(ticket::setOrder);
        }

        return ticketRepository.save(ticket);
    }

    public List<SupportTicket> getUserTickets(Long userId) {
        return ticketRepository.findByUserId(userId);
    }

    public List<SupportTicket> getAllTickets() {
        return ticketRepository.findAllByOrderByCreatedAtDesc();
    }

    public SupportTicket updateTicket(Long ticketId, String status, String adminNotes) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
        ticket.setStatus(SupportTicket.TicketStatus.valueOf(status));
        ticket.setAdminNotes(adminNotes);
        if ("RESOLVED".equals(status) || "CLOSED".equals(status)) {
            ticket.setResolvedAt(LocalDateTime.now());
        }
        return ticketRepository.save(ticket);
    }
}
