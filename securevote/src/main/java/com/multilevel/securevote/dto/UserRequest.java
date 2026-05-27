package com.multilevel.securevote.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserRequest {
    private String name;
    private String email;
    private String password;
    private LocalDate dob;
    private String gender;
    private Integer houseNo;
    private String street;
    private String postalCode;
    private String city;
    private String state;
    private String country;
    private String phone;
    private String aadharNo;
    private String panNo;
}
