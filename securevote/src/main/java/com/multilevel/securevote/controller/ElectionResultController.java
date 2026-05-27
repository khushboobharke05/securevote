package com.multilevel.securevote.controller;

import com.multilevel.securevote.dto.ElectionResultFinal;
import com.multilevel.securevote.service.ElectionResultService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/results")
public class ElectionResultController {
    @Autowired
    private ElectionResultService electionResultService;

    @GetMapping("/elections/{id}")
    public ResponseEntity<ElectionResultFinal> getResults(@PathVariable Integer id) {

        return ResponseEntity.ok(electionResultService.getElectionResults(id));
    }
}
