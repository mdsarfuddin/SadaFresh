package com.sadafresh.controller;

import com.sadafresh.dto.ApiResponse;
import com.sadafresh.repository.ServiceAreaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/areas")
@CrossOrigin
public class AreaController {

    @Autowired private ServiceAreaRepository serviceAreaRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<?>> getActiveAreas() {
        return ResponseEntity.ok(ApiResponse.ok(serviceAreaRepository.findByIsActiveTrue()));
    }
}
