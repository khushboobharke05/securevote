package com.multilevel.securevote.service;

import com.multilevel.securevote.dto.CandidateElectionRequest;
import com.multilevel.securevote.dto.CandidateRequest;
import com.multilevel.securevote.dto.CandidateResponse;
import com.multilevel.securevote.exception.AlreadyExistsException;
import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.*;
import com.multilevel.securevote.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.List;

@Service
public class CandidateElectionService {

    @Autowired
    private CandidateElectionRepository candidateElectionRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private ElectionRepository electionRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private PartyRepository partyRepository;

    @Autowired
    private UserRepository userRepository;

    public List<CandidateResponse> getCandidatesForUser(Integer electionId, Integer userId){
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User Not Found"));

        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new ResourceNotFoundException("Election Not Found"));

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime start = election.getStartDate();
        LocalDateTime end = election.getEndDate();
        if (now.isBefore(start) || now.isAfter(end)) {
            throw new IllegalStateException("Election is not active");
        }
        Location constituency = user.getConstituency();

        List<CandidateElection> list = candidateElectionRepository.findByElectionIdAndConstituency(election, constituency);

        return list.stream()
                .map(ce -> new CandidateResponse(
                        ce.getCandidateId().getId(),
                        ce.getCandidateId().getUserId().getName(),
                        ce.getPartyId().getPartyName(),
                        ce.getConstituency().getName(),
                        ce.getCandidateId().getUserId().getProfileImageUrl()
                )).toList();
    }

    public List<CandidateResponse> getCandidatesByElectionId(Integer electionId){
        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new ResourceNotFoundException("Election Not Found"));

        List<CandidateElection> list = candidateElectionRepository.findByElectionId(election);

        return list.stream()
                .map(ce -> new CandidateResponse(
                        ce.getCandidateId().getId(),
                        ce.getCandidateId().getUserId().getName(),
                        ce.getPartyId().getPartyName(),
                        ce.getConstituency().getName(),
                        ce.getCandidateId().getUserId().getProfileImageUrl()
                )).toList();
    }
}
