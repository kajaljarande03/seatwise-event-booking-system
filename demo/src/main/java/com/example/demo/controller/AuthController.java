package com.example.demo.controller;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.entity.User;
import com.example.demo.service.JwtService;
import com.example.demo.service.UserService;
import com.example.demo.dto.LoginRequest;
@RestController 
@RequestMapping ("/api/auth")


public class AuthController {
    private final UserService userService;
    private final JwtService jwtService;
    public AuthController(UserService userService ,JwtService jwtService){
        this.userService=userService;
        this.jwtService=jwtService;
    }
    @PostMapping("/register")
    public ResponseEntity<String> registerUser(
        @Valid @RequestBody RegisterRequest request){
            User user=new User();
            user.setFullName(request.getFullName());
            user.setEmail(request.getEmail());
            user.setPassword(request.getPassword());
            user.setPhoneNumber(request.getPhoneNumber());

            userService.registerUser(user);

            return ResponseEntity.ok("User registered successfully!");
        }
        @PostMapping("/login")
        public ResponseEntity<String> loginUser(
            @Valid @RequestBody LoginRequest request){
                User user = userService.loginUser(
                    request.getEmail(),
                    request.getPassword()
                );
                String token=jwtService.generateToken(user.getEmail());
                return ResponseEntity.ok(token);

            }
        

    }