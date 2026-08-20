package com.kaverybank.security;

import com.kaverybank.entity.User;
import com.kaverybank.exception.AuthenticationException;
import com.kaverybank.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserContext {

    private final AuthenticationFacade authenticationFacade;
    private final UserRepository userRepository;

    public User getCurrentUser() {
        Authentication authentication = authenticationFacade.getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }

        String email = authentication.getName();
        return userRepository.findByEmail(email).orElse(null);
    }

    public Long getCurrentUserId() {
        User user = getCurrentUser();
        if (user == null) {
            throw new AuthenticationException("User session is invalid or expired");
        }
        return user.getId();
    }

    public String getCurrentUserEmail() {
        Authentication authentication = authenticationFacade.getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }
        return authentication.getName();
    }
}
