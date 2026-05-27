package com.multilevel.securevote.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Immutable;

import java.time.LocalDateTime;

@Entity
@Table(name = "vote")
@Immutable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Vote {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "election_id", updatable = false)
    private Integer electionId;

    @Column(name = "constituency_id", updatable = false)
    private Integer constituencyId;

    @Column(updatable = false)
    private LocalDateTime voteTime;

    @JsonIgnore
    @Column(name = "voter_election_hash", length = 64, updatable = false)
    private String voterElectionHash;

    @JsonIgnore
    @Column(name = "encrypted_payload", columnDefinition = "TEXT", updatable = false)
    private String encryptedPayload;

    @JsonIgnore
    @Column(name = "record_signature", length = 64, updatable = false)
    private String recordSignature;
}
