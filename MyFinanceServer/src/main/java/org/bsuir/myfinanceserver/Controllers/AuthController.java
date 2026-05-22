package org.bsuir.myfinanceserver.Controllers;

import org.bsuir.myfinanceserver.DTO.JwtRequest;
import org.bsuir.myfinanceserver.DTO.JwtResponse;
import org.bsuir.myfinanceserver.DTO.RegistrationRequest;
import org.bsuir.myfinanceserver.Services.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@RequestBody JwtRequest request) {
        JwtResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<JwtResponse> register(@RequestBody RegistrationRequest request) {
        JwtResponse response = authService.register(request);
        return ResponseEntity.ok(response);
    }
}

