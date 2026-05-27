package com.multilevel.securevote.repository;

import com.multilevel.securevote.model.Party;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PartyRepository extends JpaRepository<Party, Integer> {

    public Party findByPartyName(String partyName);
    List<Party> findByPartyNameContainingIgnoreCase(String partyName);
    Optional<Party> findByPartyNameIgnoreCase(String partyName);
}
