package com.kaverybank.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class WebViewController {

    @GetMapping(value = {
        "/",
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password",
        "/customer",
        "/customer/**",
        "/admin",
        "/admin/**"
    })
    public String forward() {
        return "forward:/index.html";
    }
}
