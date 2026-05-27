package com.multilevel.securevote.dto;

import lombok.*;

@Data
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CandidateStat {
    private String name;
    private String party;
    private Integer votes;
    private Double pct;
    private String status;
}
