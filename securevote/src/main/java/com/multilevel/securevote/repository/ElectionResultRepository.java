package com.multilevel.securevote.repository;

import com.multilevel.securevote.model.ElectionResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.NativeQuery;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ElectionResultRepository extends JpaRepository<ElectionResult, Integer> {
    List<ElectionResult> findByElectionId(Integer electionId);
}
