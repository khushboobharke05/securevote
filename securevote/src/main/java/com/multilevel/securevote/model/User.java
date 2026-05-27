package com.multilevel.securevote.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.multilevel.securevote.Enum.RoleType;
import jakarta.persistence.*;
import jakarta.persistence.Entity;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDateTime;
import java.time.LocalDate;

@Entity
@Table(name = "user")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String name;

    @Column(unique = true)
    private String email;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate dob;
    private String gender;

    private Integer houseNo;
    private String street;
    private String postalCode;
    private String city;
    private String state;
    private String country;

    private String phone;

    @Column(unique = true)
    private String aadharNo;

    @Column(unique = true)
    private String panNo;

    @Enumerated(EnumType.STRING)
    private RoleType role;

    @ManyToOne
    @JoinColumn(name = "constituency_id")
    private Location constituency;

    @Column(name = "profile_image_url")
    private String profileImageUrl;

    @Column(name = "reset_password_token")
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String resetPasswordToken;

    @Column(name = "reset_password_expire")
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private LocalDateTime resetPasswordExpire;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}