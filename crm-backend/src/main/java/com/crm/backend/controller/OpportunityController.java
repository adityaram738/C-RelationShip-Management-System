
package com.crm.backend.controller;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.crm.backend.entity.Opportunity;
import com.crm.backend.service.OpportunityService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/opportunities")
@CrossOrigin(origins = "http://localhost:4200")
public class OpportunityController {

    private final OpportunityService opportunityService;

    public OpportunityController(
            OpportunityService opportunityService) {
        this.opportunityService = opportunityService;
    }

    public record OpportunityRequest(
        @NotNull Long leadId,
        @NotBlank @Size(max = 150) String opportunityName,
        @NotNull @DecimalMin("0.00") BigDecimal estimatedValue,
        @NotNull LocalDate expectedCloseDate,
        @NotBlank @Size(max = 40) String stage,
        @NotNull
        @DecimalMin("0.00")
        @DecimalMax("100.00") BigDecimal probability
    ) {
        public Opportunity toEntity() {
            Opportunity opportunity = new Opportunity();
            opportunity.setOpportunityName(opportunityName);
            opportunity.setEstimatedValue(estimatedValue);
            opportunity.setExpectedCloseDate(expectedCloseDate);
            opportunity.setStage(stage);
            opportunity.setProbability(probability);
            return opportunity;
        }
    }

    @GetMapping
    public List<Opportunity> getAllOpportunities() {
        return opportunityService.getAllOpportunities();
    }

    @GetMapping("/{id}")
    public Opportunity getOpportunityById(@PathVariable Long id) {
        return opportunityService.getOpportunityById(id);
    }

    @GetMapping("/by-lead/{leadId}")
    public List<Opportunity> getOpportunitiesByLead(
            @PathVariable Long leadId) {

        return opportunityService.getOpportunitiesByLead(leadId);
    }

    @GetMapping("/by-stage/{stage}")
    public List<Opportunity> getOpportunitiesByStage(
            @PathVariable String stage) {

        return opportunityService.getOpportunitiesByStage(stage);
    }

    @PostMapping
    public ResponseEntity<Opportunity> createOpportunity(
            @Valid @RequestBody OpportunityRequest request) {

        Opportunity saved = opportunityService.createOpportunity(
            request.leadId(), request.toEntity()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public Opportunity updateOpportunity(
            @PathVariable Long id,
            @Valid @RequestBody OpportunityRequest request) {

        return opportunityService.updateOpportunity(
            id, request.leadId(), request.toEntity()
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOpportunity(
            @PathVariable Long id) {

        opportunityService.deleteOpportunity(id);
        return ResponseEntity.noContent().build();
    }
}
