package com.multilevel.securevote.dto;

import lombok.*;

import java.util.List;

@Data
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ConstituencyStat {
    private String id;
    private String name;
    private Double turnout;
    private List<CandidateStat> candidates;
}
