package com.multilevel.securevote.dto;

import lombok.*;

import java.util.Map;

@Data
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponse {
    private ElectionStats national;
    private Map<String, ElectionStats> states;
}
