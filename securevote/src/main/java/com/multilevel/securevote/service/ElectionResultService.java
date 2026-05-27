package com.multilevel.securevote.service;

import com.multilevel.securevote.dto.ElectionResultFinal;
import com.multilevel.securevote.dto.ElectionResultResponse;
import com.multilevel.securevote.dto.VotePayload;
import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.Candidate;
import com.multilevel.securevote.model.CandidateElection;
import com.multilevel.securevote.model.Election;
import com.multilevel.securevote.model.Location;
import com.multilevel.securevote.model.Vote;
import com.multilevel.securevote.repository.CandidateElectionRepository;
import com.multilevel.securevote.repository.CandidateRepository;
import com.multilevel.securevote.repository.ElectionRepository;
import com.multilevel.securevote.repository.ElectionResultRepository;
import com.multilevel.securevote.repository.LocationRepository;
import com.multilevel.securevote.repository.VoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ElectionResultService {

    @Autowired
    private ElectionRepository electionRepository;

    @Autowired
    private VoteRepository voteRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private CandidateElectionRepository candidateElectionRepository;

    @Autowired
    private ElectionResultRepository electionResultRepository;

    @Autowired
    private VoteSecurityService voteSecurityService;

    public ElectionResultFinal getElectionResults(Integer electionId) {
        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new ResourceNotFoundException("Election not found"));

        List<Vote> votes = voteRepository.findAllByElectionId(electionId);
        Map<Integer, Map<Integer, Long>> voteCountsByConstituency = new HashMap<>();

        for (Vote vote : votes) {
            VotePayload payload = voteSecurityService.verifyAndDecrypt(vote);
            Integer constituencyId = payload.getConstituencyId();
            Integer candidateId = payload.getCandidateId();

            voteCountsByConstituency
                    .computeIfAbsent(constituencyId, ignored -> new HashMap<>())
                    .merge(candidateId, 1L, Long::sum);
        }

        List<ElectionResultResponse> resultList = new ArrayList<>();
        Map<String, Integer> partyWinCount = new HashMap<>();

        for (Map.Entry<Integer, Map<Integer, Long>> constituencyEntry : voteCountsByConstituency.entrySet()) {
            Integer constituencyId = constituencyEntry.getKey();
            Map.Entry<Integer, Long> winner = constituencyEntry.getValue()
                    .entrySet()
                    .stream()
                    .max(Map.Entry.comparingByValue())
                    .orElseThrow(() -> new ResourceNotFoundException("No votes found for constituency"));

            Location constituency = locationRepository.findById(constituencyId)
                    .orElseThrow(() -> new ResourceNotFoundException("Constituency not found"));

            Candidate candidate = candidateRepository.findById(winner.getKey())
                    .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

            CandidateElection ce = candidateElectionRepository
                    .findByCandidateIdAndElectionId(candidate, election)
                    .orElseThrow(() -> new ResourceNotFoundException("CandidateElection not found"));

            String partyName = ce.getPartyId().getPartyName();

            resultList.add(new ElectionResultResponse(
                    constituency.getName(),
                    candidate.getUserId().getName(),
                    partyName,
                    winner.getValue().intValue()
            ));

            partyWinCount.put(partyName, partyWinCount.getOrDefault(partyName, 0) + 1);
        }

        String overallWinner = partyWinCount.entrySet()
                .stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("No Winner");

        return new ElectionResultFinal(resultList, overallWinner);
    }
}
