package com.multilevel.securevote.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "election_result")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ElectionResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name="election_id")
    private Election election;

    @ManyToOne
    @JoinColumn(name="constituency_id")
    private Location constituency;

    @ManyToOne
    @JoinColumn(name="candidate_id")
    private Candidate candidate;

    @ManyToOne
    @JoinColumn(name="party_id")
    private Party party;

    private Integer totalVotes;

    private LocalDateTime declaredAt;
}
