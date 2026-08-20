package com.kaverybank.util;

import java.util.concurrent.ThreadLocalRandom;

public class CustomerIdGenerator {

    private static final String PREFIX = "KB-CUST-";

    private CustomerIdGenerator() {
    }

    public static String generateCustomerId() {
        long timestampPart = (System.currentTimeMillis() / 1000) % 100000;
        int randomPart = ThreadLocalRandom.current().nextInt(10, 99);
        return PREFIX + String.format("%05d%02d", timestampPart, randomPart);
    }
}
