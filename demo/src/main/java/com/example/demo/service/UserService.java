
package com.example.demo.service;

import com.example.demo.repository.UserRepository;
import com.example.demo.dto.UserResponse;
import com.example.demo.entity.User;
import com.example.demo.entity.Role;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public boolean isEmailExists(String email) {
        return userRepository.findByEmail(email).isPresent();
    }

    public User saveUser(User user) {
        return userRepository.save(user);
    }

    // Register User
    public User registerUser(User user) {

        if (isEmailExists(user.getEmail())) {
            throw new RuntimeException("Email already registered!");
        }

        user.setRole(Role.USER);
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        return saveUser(user);
    }

    // Login User
    public User loginUser(String email, String password) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        return user;
    }

    // Get User Profile
    public User getUserProfile(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    // Update User Profile
    public User updateUserProfile(
            String email,
            String fullName,
            String phoneNumber) {

        User user = getUserProfile(email);

        if (fullName == null || fullName.trim().isEmpty()) {
            throw new RuntimeException("Full name is required");
        }

        user.setFullName(fullName.trim());
        user.setPhoneNumber(phoneNumber);

        return userRepository.save(user);
    }

    // Update Profile Photo
    public User updateProfilePhoto(
            String email,
            String profilePhoto) {

        User user = getUserProfile(email);

        user.setProfilePhoto(profilePhoto);

        return userRepository.save(user);
    }

    // Get Total Registered Users
    public long getTotalUsers() {
        return userRepository.count();
    }

    // Get All Registered Users
    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(user -> new UserResponse(
                        user.getId(),
                        user.getFullName(),
                        user.getEmail(),
                        user.getPhoneNumber(),
                        user.getRole()
                ))
                .toList();
    }
}
