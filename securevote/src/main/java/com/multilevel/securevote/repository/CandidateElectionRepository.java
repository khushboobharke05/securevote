package com.multilevel.securevote.repository;

import com.multilevel.securevote.model.Candidate;
import com.multilevel.securevote.model.CandidateElection;
import com.multilevel.securevote.model.Election;
import com.multilevel.securevote.model.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.NativeQuery;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CandidateElectionRepository extends JpaRepository<CandidateElection, Integer> {

    boolean existsByCandidateIdAndElectionId(Candidate candidate, Election election);

    List<CandidateElection> findByElectionIdAndConstituency(Election election, Location constituency);

    List<CandidateElection> findByElectionId(Election election);

    Optional<CandidateElection> findByCandidateIdAndElectionId(Candidate candidate, Election election);

    List<CandidateElection> findByCandidateId_UserId_NameContainingIgnoreCase(String name);
}
