package com.kaverybank.service.impl;

import com.kaverybank.dto.customer.CustomerResponse;
import com.kaverybank.dto.customer.CustomerUpdateRequest;
import com.kaverybank.entity.AuditLog.AuditResult;
import com.kaverybank.entity.Customer;
import com.kaverybank.entity.User;
import com.kaverybank.exception.AuthenticationException;
import com.kaverybank.exception.ResourceNotFoundException;
import com.kaverybank.repository.CustomerRepository;
import com.kaverybank.repository.UserRepository;
import com.kaverybank.service.AuditLogService;
import com.kaverybank.service.CustomerService;
import com.kaverybank.util.CustomerIdGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Override
    public CustomerResponse getCustomerProfile(Long userId) {
        if (userId == null) {
            throw new AuthenticationException("User session is invalid or expired");
        }

        Customer customer = customerRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
                    String name = user.getEmail().contains("@") ? user.getEmail().split("@")[0] : "Customer";
                    name = Character.toUpperCase(name.charAt(0)) + name.substring(1);

                    String customerId = CustomerIdGenerator.generateCustomerId();
                    while (customerRepository.existsByCustomerId(customerId)) {
                        customerId = CustomerIdGenerator.generateCustomerId();
                    }

                    long randDigits = ThreadLocalRandom.current().nextLong(1000000000L, 9999999999L);
                    String mobileNumber = "9" + String.valueOf(randDigits).substring(0, 9);
                    while (customerRepository.existsByMobileNumber(mobileNumber)) {
                        randDigits = ThreadLocalRandom.current().nextLong(1000000000L, 9999999999L);
                        mobileNumber = "9" + String.valueOf(randDigits).substring(0, 9);
                    }

                    String panNumber = "ABCDE" + String.format("%04d", (user.getId() * 37) % 10000) + "F";
                    while (customerRepository.existsByPanNumber(panNumber)) {
                        int rand = ThreadLocalRandom.current().nextInt(1000, 9999);
                        panNumber = "ABCDE" + rand + "F";
                    }

                    String aadhaarNumber = "1234" + String.format("%08d", (user.getId() * 73) % 100000000L);
                    while (customerRepository.existsByAadhaarNumber(aadhaarNumber)) {
                        long randAadhaar = ThreadLocalRandom.current().nextLong(100000000000L, 999999999999L);
                        aadhaarNumber = String.valueOf(randAadhaar);
                    }

                    return customerRepository.save(Customer.builder()
                            .user(user)
                            .customerId(customerId)
                            .fullName(name)
                            .dateOfBirth(java.time.LocalDate.of(1995, 1, 1))
                            .gender(Customer.Gender.MALE)
                            .mobileNumber(mobileNumber)
                            .address("Central Branch")
                            .city("Bangalore")
                            .state("Karnataka")
                            .pincode("560001")
                            .panNumber(panNumber)
                            .aadhaarNumber(aadhaarNumber)
                            .build());
                });

        return mapToResponse(customer);
    }

    @Override
    public CustomerResponse updateProfile(Long userId, CustomerUpdateRequest request) {
        if (userId == null) {
            throw new AuthenticationException("User session is invalid or expired");
        }

        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "userId", userId));

        User user = customer.getUser();

        if (request.getFullName() != null) {
            customer.setFullName(request.getFullName());
        }
        if (request.getMobileNumber() != null) {
            customer.setMobileNumber(request.getMobileNumber());
        }
        if (request.getAddress() != null) {
            customer.setAddress(request.getAddress());
        }
        if (request.getCity() != null) {
            customer.setCity(request.getCity());
        }
        if (request.getState() != null) {
            customer.setState(request.getState());
        }
        if (request.getPincode() != null) {
            customer.setPincode(request.getPincode());
        }
        if (request.getOccupation() != null) {
            customer.setOccupation(request.getOccupation());
        }
        if (request.getMonthlyIncome() != null) {
            customer.setMonthlyIncome(request.getMonthlyIncome());
        }

        customer = customerRepository.save(customer);

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "UPDATE_PROFILE", "Customer", customer.getId(), null,
                "Customer profile updated", AuditResult.SUCCESS);

        return mapToResponse(customer);
    }

    private CustomerResponse mapToResponse(Customer customer) {
        return CustomerResponse.builder()
                .id(customer.getId())
                .customerId(customer.getCustomerId())
                .fullName(customer.getFullName())
                .email(customer.getUser() != null ? customer.getUser().getEmail() : null)
                .dateOfBirth(customer.getDateOfBirth() != null ? customer.getDateOfBirth().toString() : null)
                .gender(customer.getGender() != null ? customer.getGender().name() : null)
                .mobileNumber(customer.getMobileNumber())
                .address(customer.getAddress())
                .city(customer.getCity())
                .state(customer.getState())
                .pincode(customer.getPincode())
                .panNumber(customer.getPanNumber())
                .aadhaarNumber(customer.getAadhaarNumber())
                .occupation(customer.getOccupation())
                .monthlyIncome(customer.getMonthlyIncome())
                .profilePicture(customer.getProfilePicture())
                .createdAt(customer.getCreatedAt())
                .build();
    }
}
