package com.multilevel.securevote.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VotePayload {
    private Integer electionId;
    private Integer constituencyId;
    private Integer userId;
    private Integer candidateId;
    private LocalDateTime voteTime;
}
