
package com.example.demo.controller;

import com.example.demo.dto.UserResponse;
import com.example.demo.entity.User;
import com.example.demo.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Check Admin Role
    private boolean isAdmin(Authentication authentication) {

        return authentication != null &&
                authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN")
                        || authority.getAuthority().equals("ADMIN")
                );
    }

    // Get User Profile
    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getUserProfile(
            Authentication authentication) {

        String email = authentication.getName();

        User user = userService.getUserProfile(email);

        UserResponse response = new UserResponse(
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getRole(),
                user.getProfilePhoto()
        );

        return ResponseEntity.ok(response);
    }

    // Update User Profile
    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateUserProfile(
            @RequestBody UserResponse request,
            Authentication authentication) {

        String email = authentication.getName();

        User user = userService.updateUserProfile(
                email,
                request.getFullName(),
                request.getPhoneNumber()
        );

        UserResponse response = new UserResponse(
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getRole(),
                user.getProfilePhoto()
        );

        return ResponseEntity.ok(response);
    }

    // Upload or Change Profile Photo
    @PutMapping("/profile/photo")
    public ResponseEntity<?> updateProfilePhoto(
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        String profilePhoto = request.get("profilePhoto");

        if (profilePhoto == null || profilePhoto.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Profile photo is required.");
        }

        if (!profilePhoto.startsWith("data:image/")) {
            return ResponseEntity.badRequest()
                    .body("Invalid image format.");
        }

        String email = authentication.getName();

        User user = userService.updateProfilePhoto(
                email,
                profilePhoto
        );

        UserResponse response = new UserResponse(
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getRole(),
                user.getProfilePhoto()
        );

        return ResponseEntity.ok(response);
    }

    // Remove Profile Photo
    @DeleteMapping("/profile/photo")
    public ResponseEntity<?> removeProfilePhoto(
            Authentication authentication) {

        String email = authentication.getName();

        User user = userService.updateProfilePhoto(
                email,
                null
        );

        UserResponse response = new UserResponse(
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getRole(),
                user.getProfilePhoto()
        );

        return ResponseEntity.ok(response);
    }

    // Get Total Users - Admin Only
    @GetMapping("/admin/total-users")
    public ResponseEntity<?> getTotalUsers(
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied! Admin only.");
        }

        long totalUsers = userService.getTotalUsers();

        return ResponseEntity.ok(totalUsers);
    }

    // Get All Registered Users - Admin Only
    @GetMapping("/admin/all-users")
    public ResponseEntity<?> getAllUsers(
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied! Admin only.");
        }

        List<UserResponse> users = userService.getAllUsers();

        return ResponseEntity.ok(users);
    }
}
