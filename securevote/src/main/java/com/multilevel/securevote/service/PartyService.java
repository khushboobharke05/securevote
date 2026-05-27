package com.multilevel.securevote.service;

import com.multilevel.securevote.dto.PartyRequest;
import com.multilevel.securevote.exception.AlreadyExistsException;
import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.Party;
import com.multilevel.securevote.repository.PartyRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class PartyService {

    @Autowired
    private PartyRepository partyRepository;

    public List<Party> getParty() {
        return partyRepository.findAll();
    }

    public Party getPartyById(Integer id){
        return partyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Party Not Found"));
    }

    public List<Party> searchPartyByName(String name) {
        return partyRepository.findByPartyNameContainingIgnoreCase(name);
    }
}
