package com.sadafresh.service;

import com.sadafresh.model.Category;
import com.sadafresh.model.DailyPrice;
import com.sadafresh.model.Product;
import com.sadafresh.repository.CategoryRepository;
import com.sadafresh.repository.DailyPriceRepository;
import com.sadafresh.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class ProductService {

    @Autowired private ProductRepository productRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private DailyPriceRepository dailyPriceRepository;

    public List<Map<String, Object>> getAllAvailableProducts() {
        List<Product> products = productRepository.findByIsAvailableTrue();
        return products.stream().map(this::toProductMap).toList();
    }

    public List<Map<String, Object>> getProductsByCategory(Long categoryId) {
        List<Product> products = productRepository.findAvailableByCategory(categoryId);
        return products.stream().map(this::toProductMap).toList();
    }

    public List<Map<String, Object>> searchProducts(String keyword) {
        List<Product> products = productRepository.searchByKeyword(keyword);
        return products.stream().map(this::toProductMap).toList();
    }

    public Map<String, Object> getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        return toProductMap(product);
    }

    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product updated) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        product.setName(updated.getName());
        product.setDescription(updated.getDescription());
        product.setPricePerUnit(updated.getPricePerUnit());
        product.setUnit(updated.getUnit());
        product.setStockQuantity(updated.getStockQuantity());
        product.setIsAvailable(updated.getIsAvailable());
        product.setCategory(updated.getCategory());
        return productRepository.save(product);
    }

    public void setDailyPrice(Long productId, BigDecimal price, Long adminId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        LocalDate today = LocalDate.now();

        DailyPrice dp = dailyPriceRepository
                .findByProductAndDate(product, today)
                .orElse(new DailyPrice());
        dp.setProduct(product);
        dp.setPrice(price);
        dp.setDate(today);
        dailyPriceRepository.save(dp);
    }

    public BigDecimal getTodayPrice(Product product) {
        return dailyPriceRepository.findByProductAndDate(product, LocalDate.now())
                .map(DailyPrice::getPrice)
                .orElse(product.getPricePerUnit());
    }

    private Map<String, Object> toProductMap(Product p) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", p.getId());
        map.put("name", p.getName());
        map.put("description", p.getDescription());
        map.put("unit", p.getUnit());
        map.put("imageUrl", p.getImageUrl());
        map.put("isAvailable", p.getIsAvailable());
        map.put("isSeasonal", p.getIsSeasonal());
        map.put("price", getTodayPrice(p));
        if (p.getCategory() != null) {
            map.put("categoryId", p.getCategory().getId());
            map.put("categoryName", p.getCategory().getName());
        }
        return map;
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findByIsActiveTrueOrderBySortOrderAsc();
    }
}
