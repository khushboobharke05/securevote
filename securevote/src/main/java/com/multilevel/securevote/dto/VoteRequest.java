package com.multilevel.securevote.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VoteRequest {
    private Integer electionId;
    private Integer constituency;
    private Integer userId;
    private Integer candidateId;
}
