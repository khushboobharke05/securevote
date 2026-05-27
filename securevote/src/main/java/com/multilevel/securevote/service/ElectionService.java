package com.multilevel.securevote.service;

import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.Election;
import com.multilevel.securevote.repository.ElectionRepository;
import com.multilevel.securevote.dto.ElectionRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ElectionService {
    @Autowired
    private ElectionRepository electionRepository;

//    public List<Election> getAllActiveElections(){
//        LocalDateTime today = LocalDateTime.now();
//        return electionRepository.findActiveElections(today);
//    }

    public Election getElectionById(Integer id){
        return electionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Election Not Found"));
    }

    public Election getActiveOrUpcomingElection() {
        return electionRepository.findFirstByEndDateAfterOrderByStartDateAsc(LocalDateTime.now())
                .orElse(null); // Return null if no election is scheduled
    }

    public List<Election> getAllElections() {
        return electionRepository.findAll();
    }
}
