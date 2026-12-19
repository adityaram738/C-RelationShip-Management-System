
package com.crm.backend.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.crm.backend.dto.DashboardSummary;
import com.crm.backend.dto.DashboardSummary.PipelineSummary;
import com.crm.backend.service.DashboardService;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:4200")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(
            DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    // Complete dashboard summary
    @GetMapping("/summary")
    public DashboardSummary getSummary() {
        return dashboardService.getDashboardSummary();
    }

    // Lead counts by status
    @GetMapping("/leads-by-status")
    public Map<String, Long> getLeadsByStatus() {
        return dashboardService.getLeadStatistics();
    }

    // Sales pipeline statistics
    @GetMapping("/pipeline")
    public PipelineSummary getPipeline() {
        return dashboardService.getPipelineSummary();
    }
}

