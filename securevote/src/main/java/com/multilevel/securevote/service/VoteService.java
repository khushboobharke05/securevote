package com.multilevel.securevote.service;

import com.multilevel.securevote.dto.VotePayload;
import com.multilevel.securevote.dto.VoteRequest;
import com.multilevel.securevote.exception.AlreadyExistsException;
import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.*;
import com.multilevel.securevote.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class VoteService {

    @Autowired
    private VoteRepository voteRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private ElectionRepository electionRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private VoteSecurityService voteSecurityService;

    // one check we have to put if election not active then return request
    public Vote castVote(VoteRequest dto){
        Election election = electionRepository.findById(dto.getElectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Election Not Found"));

        LocalDateTime now = LocalDateTime.now();
        if (election.getStartDate() == null || election.getEndDate() == null
                || now.isBefore(election.getStartDate()) || now.isAfter(election.getEndDate())) {
            throw new IllegalArgumentException("Election is not active");
        }

        Location constituency = locationRepository.findById(dto.getConstituency())
                .orElseThrow(() -> new ResourceNotFoundException("Constituency Not Found"));

        User user = userRepository.findById((dto.getUserId()))
                .orElseThrow(() -> new ResourceNotFoundException("User Not Found"));

        Candidate candidate = candidateRepository.findById(dto.getCandidateId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate Not Found"));

        String voterElectionHash = voteSecurityService.buildVoterElectionHash(user.getId(), election.getId());
        if(voteRepository.existsByVoterElectionHash(voterElectionHash)){
            throw new AlreadyExistsException("User already voted in current election");
        }

        Vote vote = new Vote();
        vote.setElectionId(election.getId());
        vote.setConstituencyId(constituency.getId());
        vote.setVoteTime(now);
        vote.setVoterElectionHash(voterElectionHash);
        voteSecurityService.sealVote(vote, new VotePayload(
                election.getId(),
                constituency.getId(),
                user.getId(),
                candidate.getId(),
                vote.getVoteTime()
        ));

        return voteRepository.save(vote);
    }
}
