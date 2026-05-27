package com.multilevel.securevote.repository;

import com.multilevel.securevote.model.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Integer> {
    boolean existsByVoterElectionHash(String voterElectionHash);
    List<Vote> findAllByElectionId(Integer electionId);
    long countByElectionId(Integer electionId);

    @Query("SELECT COUNT(v) FROM Vote v WHERE v.electionId = :electionId AND v.constituencyId IN " +
            "(SELECT l.id FROM Location l WHERE l.parent.id = :stateId)")
    long countByElectionIdAndStateId(@Param("electionId") Integer electionId, @Param("stateId") Integer stateId);

    @Query("SELECT COUNT(v) FROM Vote v WHERE v.electionId = :electionId AND v.constituencyId = :constituencyId")
    long countByElectionIdAndConstituencyId(@Param("electionId") Integer electionId, @Param("constituencyId") Integer constituencyId);
}
