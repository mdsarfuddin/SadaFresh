package com.sadafresh.config;

import com.sadafresh.model.User;
import com.sadafresh.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds a default admin account on first startup if none exists.
 * Admin login: admin@sadafresh.com / admin123
 * Change the password immediately after first login.
 */
@Component
public class DataSeeder implements ApplicationRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        if (!userRepository.existsByEmail("admin@sadafresh.com")) {
            User admin = new User();
            admin.setName("SadaFresh Admin");
            admin.setEmail("admin@sadafresh.com");
            admin.setPhone("9000000000");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setRole(User.Role.ADMIN);
            admin.setIsActive(true);
            userRepository.save(admin);
            System.out.println("============================================");
            System.out.println("Default admin created:");
            System.out.println("  Email   : admin@sadafresh.com");
            System.out.println("  Password: admin123");
            System.out.println("  CHANGE THIS PASSWORD AFTER FIRST LOGIN!");
            System.out.println("============================================");
        }
    }
}
