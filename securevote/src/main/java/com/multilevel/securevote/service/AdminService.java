package com.multilevel.securevote.service;

import com.multilevel.securevote.Enum.RoleType;
import com.multilevel.securevote.dto.*;
import com.multilevel.securevote.exception.AlreadyExistsException;
import com.multilevel.securevote.exception.ResourceNotFoundException;
import com.multilevel.securevote.model.*;
import com.multilevel.securevote.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AdminService {
    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private CandidateElectionRepository candidateElectionRepository;

    @Autowired
    private ElectionRepository electionRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private PartyRepository partyRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VoteRepository voteRepository;

    @Autowired
    private ElectionResultRepository electionResultRepository;

    @Autowired
    private VoteSecurityService voteSecurityService;

    public User getUserById(Integer id){
        return userRepository.findById(id)
                .orElseThrow(()-> new ResourceNotFoundException("User Not Found"));
    }

    public Candidate createCandidate(CandidateRequest dto){
        System.out.println(dto.getUserId());
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User Not Found"));

        if(candidateRepository.existsByUserId(user)){
            throw new AlreadyExistsException("User is Already a Candidate");
        }
        Candidate candidate = new Candidate();
        candidate.setUserId(user);
        candidate.setCreatedAt(LocalDateTime.now());
        candidate.setUpdatedAt(LocalDateTime.now());

        return candidateRepository.save(candidate);
    }

    public CandidateElection registerCandidateForElection(CandidateElectionRequest dto){
        Candidate candidate = candidateRepository.findById(dto.getCandidateId())
                .orElseThrow(() -> new ResourceNotFoundException("Candidate Not Found"));

        Election election = electionRepository.findById(dto.getElectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Election Not Found"));

        if (LocalDateTime.now().isAfter(election.getStartDate())) {
            throw new RuntimeException("Registration failed: The election has already started. Candidates cannot participate after the start date.");
        }

        Location constituency = locationRepository.findById(dto.getConstituency())
                .orElseThrow(() -> new ResourceNotFoundException("Constituency Not Found"));

        Party party = partyRepository.findById(dto.getPartyId())
                .orElseThrow(() -> new ResourceNotFoundException("Party Not Found"));

        if(candidateElectionRepository.existsByCandidateIdAndElectionId(candidate, election)){
            throw new AlreadyExistsException("Candidate already registered in this election");
        }

        LocalDate dob = candidate.getUserId().getDob();

        if (dob == null) {
            throw new RuntimeException("Candidate DOB not found");
        }

        int age = Period.between(dob, LocalDate.now()).getYears();

        if (age < 25) {
            throw new RuntimeException("Candidate must be at least 25 years old to contest election");
        }

        CandidateElection ce = new CandidateElection();
        ce.setCandidateId(candidate);
        ce.setElectionId(election);
        ce.setConstituency(constituency);
        ce.setPartyId(party);
        ce.setCreatedAt(LocalDateTime.now());
        ce.setUpdatedAt(LocalDateTime.now());

        return candidateElectionRepository.save(ce);
    }

    public User findVoterByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Voter not found with email: " + email));
    }

    public List<CandidateElection> searchCandidatesByName(String name) {
        return candidateElectionRepository.findByCandidateId_UserId_NameContainingIgnoreCase(name);
    }

    public Election createElection(ElectionRequest dto){
        if (dto.getStartDate().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Election start time cannot be in the past.");
        }

        // 2. Validation: Ensure end date is after start date
        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new IllegalArgumentException("Election end time must be after the start time.");
        }
        Election election = new Election();
        election.setElectionName(dto.getElectionName());
        election.setStartDate(dto.getStartDate());
        election.setEndDate(dto.getEndDate());
        election.setCreatedAt(LocalDateTime.now());
        election.setUpdatedAt(LocalDateTime.now());
        return electionRepository.save(election);
    }

    public Election updateElectionById(Integer id, ElectionRequest dto) {
        if (dto.getStartDate().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Election start time cannot be in the past.");
        }

        // 2. Validation: Ensure end date is after start date
        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new IllegalArgumentException("Election end time must be after the start time.");
        }
        Optional<Election> existingElection = electionRepository.findById(id);
        if (existingElection.isPresent()) {
            Election electionToUpdate = existingElection.get();
            electionToUpdate.setElectionName(dto.getElectionName());
            electionToUpdate.setStartDate(dto.getStartDate());
            electionToUpdate.setEndDate(dto.getEndDate());
            electionToUpdate.setUpdatedAt(LocalDateTime.now());
            return electionRepository.save(electionToUpdate);
        } else {
            throw new ResourceNotFoundException("Election Not Found");
        }
    }

    @Transactional
    public void declareResult(Integer electionId) {

        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new ResourceNotFoundException("Election not found"));

        List<Vote> votes = voteRepository.findAllByElectionId(electionId);
        Map<String, Long> results = new HashMap<>();

        for (Vote vote : votes) {
            VotePayload payload = voteSecurityService.verifyAndDecrypt(vote);
            String key = payload.getConstituencyId() + ":" + payload.getCandidateId();
            results.merge(key, 1L, Long::sum);
        }

        for (Map.Entry<String, Long> entry : results.entrySet()) {
            String[] parts = entry.getKey().split(":");
            Integer constituencyId = Integer.parseInt(parts[0]);
            Integer candidateId = Integer.parseInt(parts[1]);
            Long totalVotes = entry.getValue();

            Location constituency = locationRepository.findById(constituencyId)
                    .orElseThrow(() -> new ResourceNotFoundException("Constituency not found"));

            Candidate candidate = candidateRepository.findById(candidateId)
                    .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

            // Get party from CandidateElection
            CandidateElection ce = candidateElectionRepository
                    .findByCandidateIdAndElectionId(candidate, election)
                    .orElseThrow(() -> new ResourceNotFoundException("Candidate in the current election not found"));

            Party party = ce.getPartyId();

            // Create result
            ElectionResult er = new ElectionResult();
            er.setElection(election);
            er.setConstituency(constituency);
            er.setCandidate(candidate);
            er.setParty(party);
            er.setTotalVotes(totalVotes.intValue());
            er.setDeclaredAt(LocalDateTime.now());

            election.setResultDeclared(true);
            electionResultRepository.save(er);
        }
    }

    public Location createLocation(LocationRequest dto){
        Location location = new Location();
        location.setName(dto.getName());
        location.setType(dto.getType());
        if(dto.getParent() != null){
            Location parent = locationRepository.findById(dto.getParent())
                    .orElseThrow(() -> new ResourceNotFoundException("Parent Id Not Found"));

            location.setParent(parent);
        }
        return locationRepository.save(location);
    }

    public Party createParty(PartyRequest dto) {
        Party party = partyRepository.findByPartyName(dto.getPartyName());
        if(party == null){
            party = new Party();
            party.setPartyName(dto.getPartyName());
            party.setCreatedAt(LocalDateTime.now());
            party.setUpdatedAt(LocalDateTime.now());
            return partyRepository.save(party);
        }
        else{
            throw new AlreadyExistsException("Candidate with the name already exists");
        }
    }

    @jakarta.transaction.Transactional
    public Party updatePartyById(Integer id, PartyRequest dto){
        Optional<Party> existingParty = partyRepository.findById(id);

        if(existingParty.isPresent()){
            Party partyToUpdate = existingParty.get();
            partyToUpdate.setPartyName(dto.getPartyName());
            partyToUpdate.setUpdatedAt(LocalDateTime.now());
            return partyRepository.save(partyToUpdate);
        }else{
            throw new ResourceNotFoundException("Party Not Found");
        }
    }

    @Transactional
    public void deleteCandidateRegistration(Integer registrationId) {
        CandidateElection registration = candidateElectionRepository.findById(registrationId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration record not found"));

        // CHECK: Deletion is only allowed BEFORE the election starts
        if (LocalDateTime.now().isAfter(registration.getElectionId().getStartDate())) {
            throw new RuntimeException("Action Denied: Cannot remove a candidate once the election has commenced.");
        }

        candidateElectionRepository.delete(registration);
    }

    @Transactional
    public User promoteToAdmin(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Identity not found in central registry."));

        // Edge Case: Check if already an Admin
        if (RoleType.ADMIN.equals(user.getRole())) {
            throw new AlreadyExistsException("Subject already possesses administrative clearance.");
        }

        // Edge Case: Check if subject is a Candidate (Conflict of Interest)
        if (candidateRepository.existsByUserId(user)) {
            throw new RuntimeException("Clearance Denied: Candidates cannot hold administrative oversight roles.");
        }

        user.setRole(RoleType.ADMIN);
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }
}
