package com.kaverybank.service.impl;

import com.kaverybank.dto.beneficiary.BeneficiaryRequest;
import com.kaverybank.dto.beneficiary.BeneficiaryResponse;
import com.kaverybank.entity.Beneficiary;
import com.kaverybank.entity.Customer;
import com.kaverybank.entity.User;
import com.kaverybank.entity.AuditLog.AuditResult;
import com.kaverybank.exception.DuplicateResourceException;
import com.kaverybank.exception.InvalidTransactionException;
import com.kaverybank.exception.ResourceNotFoundException;
import com.kaverybank.mapper.BeneficiaryMapper;
import com.kaverybank.repository.BeneficiaryRepository;
import com.kaverybank.repository.CustomerRepository;
import com.kaverybank.repository.UserRepository;
import com.kaverybank.service.AuditLogService;
import com.kaverybank.service.BeneficiaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class BeneficiaryServiceImpl implements BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Override
    public List<BeneficiaryResponse> getBeneficiaries(Long userId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "userId", userId));

        return beneficiaryRepository.findByCustomerId(customer.getId()).stream()
                .map(BeneficiaryMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public BeneficiaryResponse addBeneficiary(Long userId, BeneficiaryRequest request) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "userId", userId));

        if (beneficiaryRepository.existsByCustomerIdAndAccountNumber(customer.getId(), request.getAccountNumber())) {
            throw new DuplicateResourceException("Beneficiary", "account number", request.getAccountNumber());
        }

        Beneficiary beneficiary = Beneficiary.builder()
                .customer(customer)
                .beneficiaryName(request.getBeneficiaryName())
                .accountNumber(request.getAccountNumber())
                .ifscCode(request.getIfscCode())
                .bankName(request.getBankName())
                .nickname(request.getNickname())
                .status(Beneficiary.BeneficiaryStatus.ACTIVE)
                .build();
        beneficiary = beneficiaryRepository.save(beneficiary);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "ADD_BENEFICIARY", "Beneficiary", beneficiary.getId(), null,
                "Beneficiary added: " + request.getBeneficiaryName() + " (" + request.getAccountNumber() + ")",
                AuditResult.SUCCESS);

        return BeneficiaryMapper.toResponse(beneficiary);
    }

    @Override
    @Transactional
    public BeneficiaryResponse updateBeneficiary(Long userId, Long beneficiaryId, BeneficiaryRequest request) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "userId", userId));

        Beneficiary beneficiary = beneficiaryRepository.findById(beneficiaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary", "id", beneficiaryId));

        if (!beneficiary.getCustomer().getId().equals(customer.getId())) {
            throw new InvalidTransactionException("Beneficiary does not belong to this customer");
        }

        if (!beneficiary.getAccountNumber().equals(request.getAccountNumber()) &&
                beneficiaryRepository.existsByCustomerIdAndAccountNumber(customer.getId(), request.getAccountNumber())) {
            throw new DuplicateResourceException("Beneficiary", "account number", request.getAccountNumber());
        }

        beneficiary.setBeneficiaryName(request.getBeneficiaryName());
        beneficiary.setAccountNumber(request.getAccountNumber());
        beneficiary.setIfscCode(request.getIfscCode());
        beneficiary.setBankName(request.getBankName());
        beneficiary.setNickname(request.getNickname());
        beneficiary = beneficiaryRepository.save(beneficiary);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "UPDATE_BENEFICIARY", "Beneficiary", beneficiary.getId(), null,
                "Beneficiary updated: " + request.getBeneficiaryName() + " (" + request.getAccountNumber() + ")",
                AuditResult.SUCCESS);

        return BeneficiaryMapper.toResponse(beneficiary);
    }

    @Override
    @Transactional
    public void deleteBeneficiary(Long userId, Long beneficiaryId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "userId", userId));

        Beneficiary beneficiary = beneficiaryRepository.findById(beneficiaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary", "id", beneficiaryId));

        if (!beneficiary.getCustomer().getId().equals(customer.getId())) {
            throw new InvalidTransactionException("Beneficiary does not belong to this customer");
        }

        beneficiaryRepository.delete(beneficiary);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "DELETE_BENEFICIARY", "Beneficiary", beneficiaryId, null,
                "Beneficiary deleted: " + beneficiary.getBeneficiaryName() + " (" + beneficiary.getAccountNumber() + ")",
                AuditResult.SUCCESS);
    }

    @Override
    @Transactional
    public BeneficiaryResponse toggleBeneficiaryStatus(Long userId, Long beneficiaryId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "userId", userId));

        Beneficiary beneficiary = beneficiaryRepository.findById(beneficiaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary", "id", beneficiaryId));

        if (!beneficiary.getCustomer().getId().equals(customer.getId())) {
            throw new InvalidTransactionException("Beneficiary does not belong to this customer");
        }

        if (beneficiary.getStatus() == Beneficiary.BeneficiaryStatus.ACTIVE) {
            beneficiary.setStatus(Beneficiary.BeneficiaryStatus.INACTIVE);
        } else {
            beneficiary.setStatus(Beneficiary.BeneficiaryStatus.ACTIVE);
        }
        beneficiary = beneficiaryRepository.save(beneficiary);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        auditLogService.createLog(user.getId(), user.getEmail(), user.getRole().name(),
                "TOGGLE_BENEFICIARY_STATUS", "Beneficiary", beneficiary.getId(), null,
                "Beneficiary status changed to " + beneficiary.getStatus(),
                AuditResult.SUCCESS);

        return BeneficiaryMapper.toResponse(beneficiary);
    }
}

