package com.multilevel.securevote.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "candidate_election")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CandidateElection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @ManyToOne
    @JoinColumn(name="candidate_id")
    private Candidate candidateId;
    @ManyToOne
    @JoinColumn(name="election_id")
    private Election electionId;
    @ManyToOne
    @JoinColumn(name="constituency_id")
    private Location constituency;
    @ManyToOne
    @JoinColumn(name="party_id")
    private Party partyId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
