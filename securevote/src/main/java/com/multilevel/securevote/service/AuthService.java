package com.multilevel.securevote.service;

import com.multilevel.securevote.Enum.RoleType;
import com.multilevel.securevote.dto.AuthResponse;
import com.multilevel.securevote.dto.LoginRequest;
import com.multilevel.securevote.dto.LogoutResponse;
import com.multilevel.securevote.dto.UserRequest;
import com.multilevel.securevote.exception.AlreadyExistsException;
import com.multilevel.securevote.exception.InvalidCredentialsException;
import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.Location;
import com.multilevel.securevote.model.RevokedToken;
import com.multilevel.securevote.model.User;
import com.multilevel.securevote.repository.LocationRepository;
import com.multilevel.securevote.repository.RevokedTokenRepository;
import com.multilevel.securevote.repository.UserRepository;
import org.apache.commons.codec.digest.DigestUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final LocationRepository locationRepository;
    private final RevokedTokenRepository revokedTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final CloudinaryService cloudinaryService;
    private final EmailService emailService;

    public AuthService(UserRepository userRepository,
                       LocationRepository locationRepository,
                       RevokedTokenRepository revokedTokenRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       CloudinaryService cloudinaryService,
                       EmailService emailService) {
        this.userRepository = userRepository;
        this.locationRepository = locationRepository;
        this.revokedTokenRepository = revokedTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.cloudinaryService = cloudinaryService;
        this.emailService = emailService;
    }

    @Value("${frontend.url}")
    private String frontendUrl;

    @Transactional
    public AuthResponse signup(UserRequest userRequest, MultipartFile file) {
        validateUniqueFields(userRequest);

        if (userRequest.getDob() == null) {
            throw new IllegalArgumentException("Date of birth is required");
        }

        int age = Period.between(userRequest.getDob(), LocalDate.now()).getYears();

        if (age < 18) {
            throw new IllegalArgumentException("User must be at least 18 years old");
        }

        User user = new User();
        user.setName(userRequest.getName());
        user.setEmail(userRequest.getEmail());
        user.setPassword(passwordEncoder.encode(userRequest.getPassword()));
        user.setDob(userRequest.getDob());
        user.setGender(userRequest.getGender());
        user.setHouseNo(userRequest.getHouseNo());
        user.setStreet(userRequest.getStreet());
        user.setPostalCode(userRequest.getPostalCode());
        user.setCity(userRequest.getCity());
        user.setState(userRequest.getState());
        user.setCountry(userRequest.getCountry());
        user.setPhone(userRequest.getPhone());
        user.setAadharNo(userRequest.getAadharNo());
        user.setPanNo(userRequest.getPanNo());
        user.setRole(RoleType.VOTER);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        String imageUrl;
        System.out.println("File: " + file);
        System.out.println("Is Empty: " + (file != null ? file.isEmpty() : "null"));
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image is required");
        }

        imageUrl = cloudinaryService.uploadImage(file);

        user.setProfileImageUrl(imageUrl);
        System.out.println("ALL DATA:");
        System.out.println("Name: " + userRequest.getName());
        System.out.println("City: " + userRequest.getCity());
        System.out.println("State: " + userRequest.getState());
        System.out.println("Country: " + userRequest.getCountry());
        if (userRequest.getCity() != null) {
            Location constituency = locationRepository.findByName(userRequest.getCity())
                    .orElseThrow(() -> new ResourceNotFoundException("Constituency not found"));
            user.setConstituency(constituency);
        }

        User savedUser = userRepository.save(user);

        String html = """
        <html>
        <body style="font-family: Arial; line-height: 1.6;">

            <h3 style="color: #000;">Online Voting Registration Confirmation</h3>

            <p>Dear %s,</p>

            <p>
                This is to inform you that your registration for the Online Voting System
                has been successfully completed.
            </p>

            <p>
                You are now eligible to participate in the upcoming elections as per
                the applicable rules and regulations.
            </p>

            <p>
                Please ensure that your credentials remain confidential and do not share
                them with anyone.
            </p>

            <br/>

            <p>
                This is a system-generated notification. No reply is required.
            </p>

        </body>
        </html>
        """.formatted(savedUser.getName());

        // Send Email
        emailService.sendHtmlEmail(
                savedUser.getEmail(),
                "Online Voting Registration Confirmation",
                html
        );

        return new AuthResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getRole()
        );
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest loginRequest) {
        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }

    @Transactional(readOnly = true)
    public String issueToken(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));
        return jwtService.generateToken(user);
    }

    @Transactional
    public LogoutResponse logout(String authorizationHeader) {
        String token = jwtService.extractTokenFromHeader(authorizationHeader);

        if (revokedTokenRepository.existsByToken(token)) {
            return new LogoutResponse("Token already logged out");
        }

        if (!jwtService.isTokenValid(token)) {
            throw new InvalidCredentialsException("Invalid or expired token");
        }

        RevokedToken revokedToken = new RevokedToken();
        revokedToken.setToken(token);
        revokedToken.setExpiresAt(jwtService.extractExpiration(token));
        revokedToken.setRevokedAt(LocalDateTime.now());
        revokedTokenRepository.save(revokedToken);

        return new LogoutResponse("Logged out successfully");
    }

    private void validateUniqueFields(UserRequest userRequest) {
        if (userRepository.existsByEmail(userRequest.getEmail())) {
            throw new AlreadyExistsException("Email already exists");
        }
        if (userRepository.existsByAadharNo(userRequest.getAadharNo())) {
            throw new AlreadyExistsException("Aadhar number already exists");
        }
        if (userRepository.existsByPanNo(userRequest.getPanNo())) {
            throw new AlreadyExistsException("PAN number already exists");
        }
    }

    public String sendResetLink(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User doesn't exist"));

        // Generate token
        String resetToken = UUID.randomUUID().toString();

        // Hash token
        String hashedToken = DigestUtils.sha256Hex(resetToken);

        user.setResetPasswordToken(hashedToken);
        user.setResetPasswordExpire(LocalDateTime.now().plusMinutes(15));

        userRepository.save(user);

        // Reset URL
        String resetURL = frontendUrl + "/reset-password/" + resetToken;

        String html = """
        <html>
        <body>
            <p>You requested a password reset.</p>
            <p>This link is valid for 15 minutes:</p>
            <a href="%s">Reset Password</a>
            <p>If not requested, ignore this.</p>
        </body>
        </html>
        """.formatted(resetURL);

        emailService.sendHtmlEmail(user.getEmail(), "Password Reset Request", html);

        return "Reset link sent to email";
    }

    public String verifyResetToken(String token) {

        String hashedToken = DigestUtils.sha256Hex(token);

        User user = userRepository
                .findByResetPasswordTokenAndResetPasswordExpireAfter(
                        hashedToken,
                        LocalDateTime.now()
                )
                .orElseThrow(() -> new InvalidCredentialsException("Invalid or expired token"));

        return "Token is valid";
    }

    public String resetPassword(String token, String newPassword) {

        String hashedToken = DigestUtils.sha256Hex(token);

        User user = userRepository
                .findByResetPasswordTokenAndResetPasswordExpireAfter(
                        hashedToken,
                        LocalDateTime.now()
                )
                .orElseThrow(() -> new InvalidCredentialsException("Invalid or expired token"));

        // Hash password
        user.setPassword(passwordEncoder.encode(newPassword));

        // Clear fields
        user.setResetPasswordToken(null);
        user.setResetPasswordExpire(null);

        userRepository.save(user);

        return "Password reset successfully";
    }
}
