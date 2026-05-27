package com.multilevel.securevote.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ElectionResultResponse {
    private String constituencyName;
    private String candidateName;
    private String partyName;
    private Integer totalVotes;
}
