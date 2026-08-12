package com.sadafresh.controller;

import com.sadafresh.dto.ApiResponse;
import com.sadafresh.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search) {
        try {
            List<Map<String, Object>> products;
            if (search != null && !search.isBlank()) {
                products = productService.searchProducts(search);
            } else if (categoryId != null) {
                products = productService.getProductsByCategory(categoryId);
            } else {
                products = productService.getAllAvailableProducts();
            }
            return ResponseEntity.ok(ApiResponse.ok(products));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProduct(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(productService.getProductById(id)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<?>> getCategories() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getAllCategories()));
    }
}
