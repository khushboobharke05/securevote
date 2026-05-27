package com.multilevel.securevote.dto;

import lombok.*;

@Data
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PartyStat {
    private String party;
    private Integer seats;
    private Double pct;
    private String fill;
}
