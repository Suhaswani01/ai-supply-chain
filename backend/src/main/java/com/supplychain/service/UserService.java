package com.supplychain.service;

import com.supplychain.dto.CreateUserRequest;
import com.supplychain.dto.UpdateUserRoleRequest;
import com.supplychain.dto.UserResponse;
import com.supplychain.entity.User;
import com.supplychain.exception.DuplicateResourceException;
import com.supplychain.exception.InvalidOperationException;
import com.supplychain.exception.ResourceNotFoundException;
import com.supplychain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserResponse::from)
                .toList();
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email already exists: " + email);
        }

        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUserRole(Long id, UpdateUserRoleRequest request, String currentUserEmail) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));

        if (user.getEmail().equalsIgnoreCase(currentUserEmail) && request.getRole() != User.Role.ROLE_ADMIN) {
            throw new InvalidOperationException("You cannot remove your own admin role");
        }

        user.setRole(request.getRole());
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id, String currentUserEmail) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));

        if (user.getEmail().equalsIgnoreCase(currentUserEmail)) {
            throw new InvalidOperationException("You cannot delete your own account");
        }

        userRepository.delete(user);
    }
}
