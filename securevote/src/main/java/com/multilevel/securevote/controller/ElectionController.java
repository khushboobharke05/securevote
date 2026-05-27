package com.multilevel.securevote.controller;

import com.multilevel.securevote.model.Election;
import com.multilevel.securevote.dto.ElectionRequest;
import com.multilevel.securevote.service.ElectionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/elections")
public class ElectionController {
    @Autowired
    private ElectionService electionService;

//    @GetMapping("/activeElections")
//    public List<Election> getAllActiveElections(){
//        return electionService.getAllActiveElections();
//    }

    @GetMapping("/{id}")
    public ResponseEntity<Election> getElectionById(@PathVariable Integer id){
        return ResponseEntity.ok(electionService.getElectionById(id));
    }

    @GetMapping("/activeElection")
    public ResponseEntity<Election> getActiveElection() {
        return ResponseEntity.ok(electionService.getActiveOrUpcomingElection());
    }

    @GetMapping("/allElections")
    public ResponseEntity<List<Election>> getAllElections() {
        return ResponseEntity.ok(electionService.getAllElections());
    }
}
