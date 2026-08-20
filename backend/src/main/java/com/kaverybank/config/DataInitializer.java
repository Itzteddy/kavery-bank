package com.kaverybank.config;

import com.kaverybank.entity.Branch;
import com.kaverybank.entity.User;
import com.kaverybank.repository.BranchRepository;
import com.kaverybank.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final BranchRepository branchRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!branchRepository.existsByBranchCode("KB001")) {
            log.info("Default branch KB001 not found. Initializing default branch...");
            Branch mainBranch = Branch.builder()
                    .branchCode("KB001")
                    .branchName("KAVERY BANK Main Branch")
                    .address("100 MG Road, Central Business District")
                    .city("Bangalore")
                    .state("Karnataka")
                    .ifscPrefix("KAVB")
                    .phone("080-25551234")
                    .build();
            branchRepository.save(mainBranch);
            log.info("Default branch KB001 created successfully.");
        }

        if (!userRepository.existsByEmail("admin@kaverybank.com")) {
            log.info("Default Admin account not found. Initializing admin user...");
            User adminUser = User.builder()
                    .email("admin@kaverybank.com")
                    .passwordHash(passwordEncoder.encode("Admin@123"))
                    .role(User.Role.ROLE_ADMIN)
                    .enabled(true)
                    .accountLocked(false)
                    .failedLoginAttempts(0)
                    .build();
            userRepository.save(adminUser);
            log.info("Default Admin user (admin@kaverybank.com) created successfully.");
        }
    }
}
