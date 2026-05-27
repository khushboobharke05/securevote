package com.multilevel.securevote.dto;

import com.multilevel.securevote.Enum.RoleType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private Integer id;
    private String name;
    private String email;
    private RoleType role;
}
