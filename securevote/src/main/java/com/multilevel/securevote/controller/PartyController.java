package com.multilevel.securevote.controller;

import com.multilevel.securevote.dto.PartyRequest;
import com.multilevel.securevote.model.Party;
import com.multilevel.securevote.service.PartyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/party")
public class PartyController {

    @Autowired
    private PartyService partyService;

    @GetMapping
    public List<Party> getParty() {
        return partyService.getParty();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Party> getPartyById(@PathVariable Integer id){
        return ResponseEntity.ok(partyService.getPartyById(id));
    }

    @GetMapping("/search")
    public List<Party> searchPartyByName(@RequestParam String name) {
        return partyService.searchPartyByName(name);
    }
}
