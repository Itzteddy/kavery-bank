package com.kaverybank.service;

import com.kaverybank.dto.beneficiary.BeneficiaryRequest;
import com.kaverybank.dto.beneficiary.BeneficiaryResponse;
import java.util.List;

public interface BeneficiaryService {
    List<BeneficiaryResponse> getBeneficiaries(Long userId);
    BeneficiaryResponse addBeneficiary(Long userId, BeneficiaryRequest request);
    BeneficiaryResponse updateBeneficiary(Long userId, Long beneficiaryId, BeneficiaryRequest request);
    void deleteBeneficiary(Long userId, Long beneficiaryId);
    BeneficiaryResponse toggleBeneficiaryStatus(Long userId, Long beneficiaryId);
}
