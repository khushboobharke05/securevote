package com.multilevel.securevote.dto;

import lombok.*;

import java.util.List;

@Data
@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ElectionStats {
    private Integer totalSeats;
    private Double turnout;
    private List<PartyStat> chartData; // Top 3 + Others
    private List<PartyStat> fullRegistry; // All parties
    private List<ConstituencyStat> constituencies; // Only populated in state-level objects
}
