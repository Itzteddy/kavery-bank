package com.kaverybank.mapper;

import com.kaverybank.dto.beneficiary.BeneficiaryResponse;
import com.kaverybank.entity.Beneficiary;

public class BeneficiaryMapper {

    private BeneficiaryMapper() {
    }

    public static BeneficiaryResponse toResponse(Beneficiary beneficiary) {
        if (beneficiary == null) {
            return null;
        }

        return BeneficiaryResponse.builder()
                .id(beneficiary.getId())
                .beneficiaryName(beneficiary.getBeneficiaryName())
                .accountNumber(beneficiary.getAccountNumber())
                .ifscCode(beneficiary.getIfscCode())
                .bankName(beneficiary.getBankName())
                .nickname(beneficiary.getNickname())
                .status(
                        beneficiary.getStatus() != null
                                ? beneficiary.getStatus().name()
                                : null
                )
                .createdAt(beneficiary.getCreatedAt())
                .build();
    }
}
