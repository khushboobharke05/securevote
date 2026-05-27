package com.multilevel.securevote.dto;

import com.multilevel.securevote.model.Candidate;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CandidateElectionRequest {
    private Integer candidateId;
    private Integer electionId;
    private Integer constituency;
    private Integer partyId;
}
