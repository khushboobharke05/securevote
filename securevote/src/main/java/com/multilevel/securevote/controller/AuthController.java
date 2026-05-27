package com.multilevel.securevote.controller;

import com.multilevel.securevote.dto.AuthResponse;
import com.multilevel.securevote.dto.LoginRequest;
import com.multilevel.securevote.dto.LogoutResponse;
import com.multilevel.securevote.dto.UserRequest;
import com.multilevel.securevote.model.User;
import com.multilevel.securevote.repository.UserRepository;
import com.multilevel.securevote.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    public AuthController(AuthService authService, UserRepository userRepository ) {
        this.authService = authService;
        this.userRepository = userRepository;
    }

    @PostMapping(value = "/signup", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AuthResponse> signup(@ModelAttribute UserRequest userRequest,  @RequestParam("image") MultipartFile file){
        AuthResponse response = authService.signup(userRequest, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest loginRequest) {
        AuthResponse response = authService.login(loginRequest);
        return ResponseEntity.ok()
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + authService.issueToken(response.getEmail()))
                .header("Access-Control-Expose-Headers", "Authorization")
                .body(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<LogoutResponse> logout(@RequestHeader("Authorization") String authorizationHeader) {
        return ResponseEntity.ok(authService.logout(authorizationHeader));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestParam String email) {
        return ResponseEntity.ok(authService.sendResetLink(email));
    }

    @GetMapping("/verify-reset-token/{token}")
    public ResponseEntity<?> verifyToken(@PathVariable String token) {
        return ResponseEntity.ok(authService.verifyResetToken(token));
    }

    @PostMapping("/reset-password/{token}")
    public ResponseEntity<?> resetPassword(
            @PathVariable String token,
            @RequestParam String password) {

        return ResponseEntity.ok(authService.resetPassword(token, password));
    }

    @GetMapping("/check-auth")
    public ResponseEntity<?> checkAuth(@RequestAttribute("userEmail") String email) {
        // Spring Boot automatically pulls "userEmail" from the request for you!

        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok().body(
                Map.of(
                        "success", true,
                        "user", Map.of(
                                "email", user.getEmail(),
                                "role", user.getRole(), // This fixes your frontend bug!
                                "name", user.getName(),
                                "id", user.getId()
                        )
                )
        );
    }
}
