package com.example.demo.service;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.util.Date;
@Service

public class JwtService {
    private final String SECRET_KEY=
            "SeatwiseSecretKeyForJwtTokenGeneration2026Secure";
    private final long EXPIRATION_TIME=1000 * 60 * 60;

    private SecretKey getSigningKey(){
        return Keys.hmacShaKeyFor(SECRET_KEY.getBytes());
    }
    public String generateToken(String email){
        return Jwts.builder()
        .subject(email)
        .issuedAt(new Date())
        .expiration(new Date(System.currentTimeMillis()+EXPIRATION_TIME))
        .signWith(getSigningKey())
        .compact();
    }
    public String extractUsername(String token){
        return Jwts.parser()
        .verifyWith(getSigningKey())
        .build()
        .parseSignedClaims(token)
        .getPayload()
        .getSubject();
    }
    public boolean isTokenValid(String token, String email){
        String tokenEmail=extractUsername(token);
        return tokenEmail.equals(email);

    }
    
}