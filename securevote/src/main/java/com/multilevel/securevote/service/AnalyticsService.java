package com.multilevel.securevote.service;

import com.multilevel.securevote.dto.*;
import com.multilevel.securevote.model.ElectionResult;
import com.multilevel.securevote.model.Location;
import com.multilevel.securevote.repository.ElectionResultRepository;
import com.multilevel.securevote.repository.UserRepository;
import com.multilevel.securevote.repository.VoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {
    @Autowired
    private ElectionResultRepository resultRepo;
    @Autowired private VoteRepository voteRepo;
    @Autowired private UserRepository userRepo;

    public AnalyticsResponse calculateAnalytics(Integer electionId) {
        List<ElectionResult> allResults = resultRepo.findByElectionId(electionId);

        // 1. National Level
        long totalVoters = userRepo.count();
        long totalVotes = voteRepo.countByElectionId(electionId);
        ElectionStats national = processStats(allResults, totalVoters, totalVotes);

        // 2. State Mapping
        Map<String, List<ElectionResult>> stateGroups = allResults.stream()
                .collect(Collectors.groupingBy(r -> r.getConstituency().getParent().getName()));

        Map<String, ElectionStats> stateStatsMap = new HashMap<>();
        stateGroups.forEach((stateName, stateResults) -> {
            Integer stateId = stateResults.get(0).getConstituency().getParent().getId();
            long sVoters = userRepo.countByConstituency_Parent_Id(stateId);
            long sVotes = voteRepo.countByElectionIdAndStateId(electionId, stateId);

            ElectionStats sStats = processStats(stateResults, sVoters, sVotes);

            // 3. Populate Constituencies for this state
            List<ConstituencyStat> cStats = stateResults.stream()
                    .collect(Collectors.groupingBy(ElectionResult::getConstituency))
                    .entrySet().stream().map(entry -> {
                        Location loc = entry.getKey();
                        List<ElectionResult> cResults = entry.getValue();
                        long cVoters = userRepo.countByConstituency_Id(loc.getId());
                        long cVotes = voteRepo.countByElectionIdAndConstituencyId(electionId, loc.getId());

                        List<CandidateStat> candidates = cResults.stream()
                                .map(r -> new CandidateStat(
                                        r.getCandidate().getUserId().getName(),
                                        r.getParty().getPartyName(),
                                        r.getTotalVotes(),
                                        cVotes == 0 ? 0 : (r.getTotalVotes() * 100.0 / cVotes),
                                        r.getTotalVotes().equals(cResults.stream().mapToInt(ElectionResult::getTotalVotes).max().orElse(0)) ? "Winner" : "Participant"
                                ))
                                .sorted(Comparator.comparing(CandidateStat::getVotes).reversed())
                                .collect(Collectors.toList());

                        return new ConstituencyStat(loc.getId().toString(), loc.getName(),
                                cVoters == 0 ? 0 : (cVotes * 100.0 / cVoters), candidates);
                    }).collect(Collectors.toList());

            sStats.setConstituencies(cStats);
            stateStatsMap.put(stateName, sStats);
        });

        return new AnalyticsResponse(national, stateStatsMap);
    }

    private ElectionStats processStats(List<ElectionResult> results, long vBasis, long voteBasis) {
        double turnout = vBasis == 0 ? 0 : (voteBasis * 100.0 / vBasis);
        List<ElectionResult> constituencyWinners = results.stream()
                .collect(Collectors.groupingBy(ElectionResult::getConstituency))
                .values().stream()
                .map(constituencyResults -> constituencyResults.stream()
                        .max(Comparator.comparing(ElectionResult::getTotalVotes))
                        .orElseThrow())
                .collect(Collectors.toList());

        Map<String, Long> seatsPerParty = constituencyWinners.stream()
                .collect(Collectors.groupingBy(r -> r.getParty().getPartyName(), Collectors.counting()));

        Map<String, Long> votesPerParty = results.stream()
                .collect(Collectors.groupingBy(r -> r.getParty().getPartyName(),
                        Collectors.summingLong(ElectionResult::getTotalVotes)));

        List<PartyStat> full = votesPerParty.entrySet().stream()
                .map(e -> {
                    long pVotes = e.getValue();
                    return new PartyStat(
                            e.getKey(),
                            seatsPerParty.getOrDefault(e.getKey(), 0L).intValue(),
                            voteBasis == 0 ? 0 : (pVotes * 100.0 / voteBasis),
                            generateColor(e.getKey())
                    );
                })
                .sorted(Comparator.comparing(PartyStat::getSeats).reversed()
                        .thenComparing(PartyStat::getPct, Comparator.reverseOrder())
                        .thenComparing(PartyStat::getParty))
                .collect(Collectors.toList());

        List<PartyStat> chart = new ArrayList<>();
        if (full.size() > 3) {
            chart.addAll(full.subList(0, 3));
            int oSeats = full.subList(3, full.size()).stream().mapToInt(PartyStat::getSeats).sum();
            double oPct = full.subList(3, full.size()).stream().mapToDouble(PartyStat::getPct).sum();
            chart.add(new PartyStat("Others", oSeats, oPct, "#cbd5e1"));
        } else { chart.addAll(full); }

        return ElectionStats.builder().totalSeats(constituencyWinners.size()).turnout(turnout).chartData(chart).fullRegistry(full).build();
    }

    private String generateColor(String s) { return String.format("#%06x", (s.hashCode() & 0xFFFFFF)); }
}
