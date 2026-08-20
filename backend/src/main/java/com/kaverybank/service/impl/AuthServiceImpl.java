package com.kaverybank.service.impl;

import com.kaverybank.dto.auth.*;
import com.kaverybank.entity.*;
import com.kaverybank.entity.AuditLog.AuditResult;
import com.kaverybank.entity.User.Role;
import com.kaverybank.exception.*;
import com.kaverybank.repository.*;
import com.kaverybank.security.JwtTokenProvider;
import com.kaverybank.service.AuditLogService;
import com.kaverybank.service.AuthService;
import com.kaverybank.service.NotificationService;
import com.kaverybank.util.AccountNumberGenerator;
import com.kaverybank.util.CustomerIdGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final BranchRepository branchRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;

    @Value("${app.refresh-token.expiration:604800000}")
    private long refreshTokenExpiration;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("User", "email", request.getEmail());
        }
        if (customerRepository.existsByMobileNumber(request.getMobileNumber())) {
            throw new DuplicateResourceException("Customer", "mobile number", request.getMobileNumber());
        }
        if (customerRepository.existsByPanNumber(request.getPanNumber())) {
            throw new DuplicateResourceException("Customer", "PAN number", request.getPanNumber());
        }
        if (customerRepository.existsByAadhaarNumber(request.getAadhaarNumber())) {
            throw new DuplicateResourceException("Customer", "Aadhaar number", request.getAadhaarNumber());
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.ROLE_CUSTOMER)
                .enabled(true)
                .accountLocked(false)
                .failedLoginAttempts(0)
                .build();
        user = userRepository.save(user);

        String customerId = CustomerIdGenerator.generateCustomerId();
        Customer customer = Customer.builder()
                .user(user)
                .customerId(customerId)
                .fullName(request.getFullName())
                .dateOfBirth(LocalDate.parse(request.getDateOfBirth()))
                .gender(Customer.Gender.valueOf(request.getGender()))
                .mobileNumber(request.getMobileNumber())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .panNumber(request.getPanNumber())
                .aadhaarNumber(request.getAadhaarNumber())
                .occupation(request.getOccupation())
                .build();
        customer = customerRepository.save(customer);

        Branch mainBranch = branchRepository.findByBranchCode("KB001")
                .orElseGet(() -> branchRepository.save(Branch.builder()
                        .branchCode("KB001")
                        .branchName("KAVERY BANK Main Branch")
                        .address("100 MG Road, Central Business District")
                        .city("Bangalore")
                        .state("Karnataka")
                        .ifscPrefix("KAVB")
                        .phone("080-25551234")
                        .build()));

        String accountNumber = AccountNumberGenerator.generateAccountNumber();
        Account account = Account.builder()
                .accountNumber(accountNumber)
                .customer(customer)
                .accountType(Account.AccountType.SAVINGS)
                .balance(java.math.BigDecimal.ZERO)
                .availableBalance(java.math.BigDecimal.ZERO)
                .ifscCode("KAVB0001")
                .branch(mainBranch)
                .status(Account.AccountStatus.ACTIVE)
                .openedDate(LocalDate.now())
                .build();
        accountRepository.save(account);

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "REGISTER", "User", user.getId(), null,
                "New customer registered: " + customer.getFullName(), AuditResult.SUCCESS);

        notificationService.createNotification(user.getId(), "Welcome to Kavery Bank",
                "Dear " + customer.getFullName() + ", welcome to Kavery Bank! Your customer ID is " + customerId,
                Notification.NotificationType.GENERAL);

        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshToken = jwtTokenProvider.generateRefreshToken(user);

        RefreshToken refreshTokenEntity = RefreshToken.builder()
                .user(user)
                .token(refreshToken)
                .expiryDate(LocalDateTime.now().plusNanos(refreshTokenExpiration * 1_000_000))
                .revoked(false)
                .build();
        refreshTokenRepository.save(refreshTokenEntity);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtTokenProvider.getAccessTokenExpiration() / 1000)
                .email(user.getEmail())
                .role(user.getRole().name())
                .userId(user.getId())
                .build();
    }

    @Override
    public AuthResponse login(LoginRequest request, String ipAddress) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AuthenticationException("Invalid email or password"));

        if (user.isAccountLocked()) {
            if (user.getLockTime() != null && user.getLockTime().plusMinutes(30).isAfter(LocalDateTime.now())) {
                throw new AccountLockedException("Account is locked. Please try again after 30 minutes.");
            }
            user.setAccountLocked(false);
            user.setFailedLoginAttempts(0);
            user.setLockTime(null);
            userRepository.save(user);
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
            if (user.getFailedLoginAttempts() >= 5) {
                user.setAccountLocked(true);
                user.setLockTime(LocalDateTime.now());
                userRepository.save(user);
                auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                        "LOGIN_LOCKED", "User", user.getId(), ipAddress,
                        "Account locked after 5 failed attempts", AuditResult.FAILURE);
                throw new AccountLockedException("Account locked after 5 failed login attempts.");
            }
            userRepository.save(user);
            auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                    "LOGIN_FAILED", "User", user.getId(), ipAddress,
                    "Failed login attempt " + user.getFailedLoginAttempts() + "/5", AuditResult.FAILURE);
            throw new AuthenticationException("Invalid email or password");
        }

        user.setFailedLoginAttempts(0);
        user.setLockTime(null);
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String refreshTokenStr = jwtTokenProvider.generateRefreshToken(user);

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(refreshTokenStr)
                .expiryDate(LocalDateTime.now().plusNanos(refreshTokenExpiration * 1_000_000))
                .revoked(false)
                .build();
        refreshTokenRepository.save(refreshToken);

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "LOGIN", "User", user.getId(), ipAddress,
                "User logged in successfully", AuditResult.SUCCESS);

        notificationService.createNotification(user.getId(), "Login Successful",
                "You have logged in successfully. If this wasn't you, please change your password immediately.",
                Notification.NotificationType.LOGIN);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenStr)
                .tokenType("Bearer")
                .expiresIn(jwtTokenProvider.getAccessTokenExpiration() / 1000)
                .email(user.getEmail())
                .role(user.getRole().name())
                .userId(user.getId())
                .build();
    }

    @Override
    public AuthResponse refreshToken(String refreshToken) {
        RefreshToken storedToken = refreshTokenRepository.findByToken(refreshToken)
                .orElseThrow(() -> new AuthenticationException("Invalid refresh token"));

        if (storedToken.isRevoked()) {
            throw new AuthenticationException("Refresh token has been revoked");
        }
        if (storedToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new AuthenticationException("Refresh token has expired");
        }

        User user = storedToken.getUser();

        String newAccessToken = jwtTokenProvider.generateAccessToken(user);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtTokenProvider.getAccessTokenExpiration() / 1000)
                .email(user.getEmail())
                .role(user.getRole().name())
                .userId(user.getId())
                .build();
    }

    @Override
    public void logout(String refreshToken) {
        RefreshToken storedToken = refreshTokenRepository.findByToken(refreshToken)
                .orElseThrow(() -> new AuthenticationException("Invalid refresh token"));

        User user = storedToken.getUser();
        storedToken.setRevoked(true);
        refreshTokenRepository.save(storedToken);

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "LOGOUT", "User", user.getId(), null,
                "User logged out successfully", AuditResult.SUCCESS);

        notificationService.createNotification(user.getId(), "Logged Out",
                "You have been logged out successfully.",
                Notification.NotificationType.LOGOUT);
    }

    @Override
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", request.getEmail()));

        String resetToken = UUID.randomUUID().toString();

        PasswordResetToken passwordResetToken = PasswordResetToken.builder()
                .user(user)
                .token(resetToken)
                .expiryDate(LocalDateTime.now().plusHours(1))
                .used(false)
                .build();
        passwordResetTokenRepository.save(passwordResetToken);

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "FORGOT_PASSWORD", "User", user.getId(), null,
                "Password reset requested", AuditResult.SUCCESS);

        sendPasswordResetEmail(user.getEmail(), resetToken);
    }

    @Override
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(request.getToken())
                .orElseThrow(() -> new AuthenticationException("Invalid reset token"));

        if (resetToken.isUsed()) {
            throw new AuthenticationException("Reset token has already been used");
        }
        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new AuthenticationException("Reset token has expired");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new InvalidTransactionException("Passwords do not match");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "RESET_PASSWORD", "User", user.getId(), null,
                "Password reset successfully", AuditResult.SUCCESS);
    }

    @Override
    public void changePassword(ChangePasswordRequest request, Long userId) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new InvalidTransactionException("Passwords do not match");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new AuthenticationException("Current password is incorrect");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "CHANGE_PASSWORD", "User", user.getId(), null,
                "Password changed successfully", AuditResult.SUCCESS);

        notificationService.createNotification(user.getId(), "Password Changed",
                "Your password has been changed successfully. If this wasn't you, please contact support immediately.",
                Notification.NotificationType.PASSWORD_CHANGED);
    }

    private void sendPasswordResetEmail(String email, String resetToken) {
        // TODO: Integrate with email service (e.g., Spring Mail / SendGrid) to send reset link
        // The email would contain a link like: https://kaverybank.com/reset-password?token={resetToken}
    }
}
