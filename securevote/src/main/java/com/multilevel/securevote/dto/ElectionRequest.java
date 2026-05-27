package com.multilevel.securevote.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ElectionRequest {
    private String electionName;
   // private String regionName;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
}
