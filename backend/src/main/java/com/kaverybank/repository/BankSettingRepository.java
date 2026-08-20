package com.kaverybank.repository;

import com.kaverybank.entity.BankSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BankSettingRepository extends JpaRepository<BankSetting, Long> {

    Optional<BankSetting> findBySettingKey(String settingKey);

    boolean existsBySettingKey(String settingKey);
}
