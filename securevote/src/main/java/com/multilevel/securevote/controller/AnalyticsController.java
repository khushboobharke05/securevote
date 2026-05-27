package com.multilevel.securevote.controller;

import com.multilevel.securevote.dto.AnalyticsResponse;
import com.multilevel.securevote.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
//@CrossOrigin(origins = "http://localhost:5173") // Adjust based on your React port
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    /**
     * Fetches comprehensive analytics for a specific election.
     * This includes national totals, state-wise breakdowns,
     * and constituency-level candidate performance.
     *
     * @param electionId The ID of the election to analyze
     * @return A DTO containing the full hierarchical results
     */
    @GetMapping("/{electionId}")
    public ResponseEntity<AnalyticsResponse> getElectionAnalytics(@PathVariable Integer electionId) {
        AnalyticsResponse response = analyticsService.calculateAnalytics(electionId);
        return ResponseEntity.ok(response);
    }
}
