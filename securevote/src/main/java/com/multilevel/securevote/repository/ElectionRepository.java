package com.multilevel.securevote.repository;

import com.multilevel.securevote.model.Election;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface ElectionRepository extends JpaRepository<Election, Integer> {
    @Query("SELECT e from Election e WHERE :today BETWEEN e.startDate AND e.endDate")
    List<Election> findActiveElections(LocalDateTime today);

    Optional<Election> findFirstByEndDateAfterOrderByStartDateAsc(LocalDateTime now);
    Optional<Election> findByElectionNameIgnoreCase(String electionName);
}
