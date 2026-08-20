package com.kaverybank.util;

import java.security.SecureRandom;

public class AccountNumberGenerator {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int ACCOUNT_NUMBER_LENGTH = 10;

    private AccountNumberGenerator() {
    }

    public static String generateAccountNumber() {
        long randomPart = (long) (SECURE_RANDOM.nextDouble() * Math.pow(10, ACCOUNT_NUMBER_LENGTH - 1));
        return "1" + String.format("%0" + (ACCOUNT_NUMBER_LENGTH - 1) + "d", randomPart);
    }
}
