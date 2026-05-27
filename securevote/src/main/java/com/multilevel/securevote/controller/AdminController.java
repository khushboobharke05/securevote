package com.multilevel.securevote.controller;

import com.multilevel.securevote.dto.*;
import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.*;
import com.multilevel.securevote.repository.CandidateRepository;
import com.multilevel.securevote.repository.ElectionRepository;
import com.multilevel.securevote.repository.LocationRepository;
import com.multilevel.securevote.repository.PartyRepository;
import com.multilevel.securevote.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

//import static org.springframework.security.authorization.AuthorityAuthorizationManager.hasAuthority;

@RestController
//@PreAuthorize("hasAuthority('ADMIN')")
@RequestMapping("/admin")
public class AdminController {
    @Autowired
    private AdminService adminService;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private PartyRepository partyRepository;

    @Autowired
    private ElectionRepository electionRepository;

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Integer id){
        return ResponseEntity.ok(adminService.getUserById(id));
    }

    @PostMapping("/createCandidate")
    public Candidate createCandidate(@RequestBody CandidateRequest dto) {
        return adminService.createCandidate(dto);
    }

    @PostMapping("/registerCandidate")
    public CandidateElection registerCandidateForElection(@RequestBody CandidateElectionRequest dto){
        return adminService.registerCandidateForElection(dto);
    }

    @GetMapping("/searchVoter")
    public ResponseEntity<User> searchVoter(@RequestParam String email) {
        return ResponseEntity.ok(adminService.findVoterByEmail(email));
    }

    @GetMapping("/searchCandidates")
    public ResponseEntity<List<CandidateElection>> search(@RequestParam String name) {
        return ResponseEntity.ok(adminService.searchCandidatesByName(name));
    }

    @GetMapping("/candidate")
    public ResponseEntity<Candidate> resolveCandidate(@RequestParam String name) {
        return ResponseEntity.ok(candidateRepository.findByUserId_NameIgnoreCase(name)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found: " + name)));
    }

    @GetMapping("/party")
    public ResponseEntity<Party> resolveParty(@RequestParam String name) {
        return ResponseEntity.ok(partyRepository.findByPartyNameIgnoreCase(name)
                .orElseThrow(() -> new ResourceNotFoundException("Party not found: " + name)));
    }

    @GetMapping("/election")
    public ResponseEntity<Election> resolveElection(@RequestParam String name) {
        return ResponseEntity.ok(electionRepository.findByElectionNameIgnoreCase(name)
                .orElseThrow(() -> new ResourceNotFoundException("Election not found: " + name)));
    }

    @GetMapping("/constituency")
    public ResponseEntity<Location> resolveLocation(@RequestParam String name) {
        return ResponseEntity.ok(locationRepository.findByNameIgnoreCase(name)
                .orElseThrow(() -> new ResourceNotFoundException("Location not found: " + name)));
    }

    @PostMapping("/createElection")
    public Election createElection(@RequestBody ElectionRequest dto){
        return adminService.createElection(dto);
    }

    @PostMapping("/updateElection/{id}")
    public ResponseEntity<Election> updatePartyById(@PathVariable Integer id, @RequestBody ElectionRequest dto){
        Election updatedElection = adminService.updateElectionById(id, dto);
        return ResponseEntity.ok(updatedElection);
    }

    @PostMapping("/declareResult/{electionId}")
    public ResponseEntity<String> declareResult(@PathVariable Integer electionId) {

        adminService.declareResult(electionId);

        return ResponseEntity.ok("Election result declared successfully");
    }

    @PostMapping("/createLocation")
    public Location createLocation(@RequestBody LocationRequest dto){
        return adminService.createLocation(dto);
    }

    @PostMapping("/createParty")
    public Party createParty(@RequestBody PartyRequest dto) {
        return adminService.createParty(dto);
    }

    @PutMapping("/updateParty/{id}")
    public ResponseEntity<Party> updatePartyById(@PathVariable Integer id, @RequestBody PartyRequest dto){
        Party updatedParty = adminService.updatePartyById(id, dto);
        return ResponseEntity.ok(updatedParty);
    }

    @DeleteMapping("/removeRegistration/{id}")
    public ResponseEntity<String> removeCandidateFromElection(@PathVariable Integer id) {
        adminService.deleteCandidateRegistration(id);
        return ResponseEntity.ok("Candidate removed from election successfully.");
    }

    @PutMapping("/promoteUser/{id}")
    public ResponseEntity<User> promoteUser(@PathVariable Integer id) {
        return ResponseEntity.ok(adminService.promoteToAdmin(id));
    }
}
