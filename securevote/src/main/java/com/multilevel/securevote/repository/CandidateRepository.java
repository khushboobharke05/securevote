package com.multilevel.securevote.repository;

import com.multilevel.securevote.model.Candidate;
import com.multilevel.securevote.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CandidateRepository extends JpaRepository<Candidate, Integer> {
    boolean existsByUserId(User user);
    Optional<Candidate> findByUserId_NameIgnoreCase(String name);
}
