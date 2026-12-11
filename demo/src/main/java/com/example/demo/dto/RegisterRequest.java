package com.example.demo.dto;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
public class RegisterRequest {
    @NotBlank (message = "Full name is required")
    private String fullName;
    @Email(message = "Please enter a valid email")
    @NotBlank (message = "Email is required")
    private String email;
    @NotBlank (message = "Password is required")
    @Size(min=8,message="Password must be at least 8 characters")
    private String password;
    @NotBlank (message = "PhoneNumber is required")
    @Pattern (regexp="^[0-9]{10}$",message = "Phone number must be exactly 10 digits")
    private String phoneNumber;
    public String getFullName(){
        return fullName;
    }
    public void setFullName(String fullName){
        this.fullName=fullName;
    }
    public String getEmail(){
        return email;
    }
    public void setEmail(String email){
        this.email=email;
    }
    public String getPassword(){
        return password;
    }
    public void setPassword(String password){
        this.password=password;
    }
    public String getPhoneNumber(){
        return phoneNumber;
    }
    public void setPhoneNumber(String phoneNumber){
        this.phoneNumber=phoneNumber;
    }
}