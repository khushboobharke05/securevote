package com.multilevel.securevote.controller;

import com.multilevel.securevote.dto.CandidateElectionRequest;
import com.multilevel.securevote.dto.CandidateResponse;
import com.multilevel.securevote.model.CandidateElection;
import com.multilevel.securevote.service.CandidateElectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping()
public class CandidateElectionController {

    @Autowired
    private CandidateElectionService candidateElectionService;

    // get all candidates in a particular election for a particular constituency
    @GetMapping("/elections/{electionId}/my-candidates")
    public List<CandidateResponse> getCandidatesForUser(@PathVariable Integer electionId, @RequestParam Integer userId){
        return candidateElectionService.getCandidatesForUser(electionId, userId);
    }
    // get all candidates participating in an election
    @GetMapping("/elections/{electionId}/all-candidates")
    public List<CandidateResponse> getCandidatesByElectionId(@PathVariable Integer electionId){
        return candidateElectionService.getCandidatesByElectionId(electionId);
    }
}
