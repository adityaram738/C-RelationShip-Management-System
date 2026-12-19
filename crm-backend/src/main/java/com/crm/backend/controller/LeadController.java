
package com.crm.backend.controller;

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

import com.crm.backend.entity.Lead;
import com.crm.backend.service.LeadService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/leads")
@CrossOrigin(origins = "http://localhost:4200")
public class LeadController {

    private final LeadService leadService;

    public LeadController(LeadService leadService) {
        this.leadService = leadService;
    }

    public record LeadRequest(
        @NotNull Long companyId,
        Long contactId,
        @Size(max = 100) String leadSource,
        @Size(max = 100) String assignedTo,
        LocalDate createdDate,
        @Size(max = 30) String status,
        @Size(max = 30) String rating,
        String notes
    ) {
        public Lead toEntity() {
            Lead lead = new Lead();
            lead.setLeadSource(leadSource);
            lead.setAssignedTo(assignedTo);
            lead.setCreatedDate(createdDate);
            lead.setStatus(status);
            lead.setRating(rating);
            lead.setNotes(notes);
            return lead;
        }
    }

    @GetMapping
    public List<Lead> getAllLeads() {
        return leadService.getAllLeads();
    }

    @GetMapping("/{id}")
    public Lead getLeadById(@PathVariable Long id) {
        return leadService.getLeadById(id);
    }

    @GetMapping("/by-status/{status}")
    public List<Lead> getLeadsByStatus(
            @PathVariable String status) {

        return leadService.getLeadsByStatus(status);
    }

    @GetMapping("/by-company/{companyId}")
    public List<Lead> getLeadsByCompany(
            @PathVariable Long companyId) {

        return leadService.getLeadsByCompany(companyId);
    }

    @PostMapping
    public ResponseEntity<Lead> createLead(
            @Valid @RequestBody LeadRequest request) {

        Lead saved = leadService.createLead(
            request.toEntity(),
            request.companyId(),
            request.contactId()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public Lead updateLead(
            @PathVariable Long id,
            @Valid @RequestBody LeadRequest request) {

        return leadService.updateLead(
            id,
            request.toEntity(),
            request.companyId(),
            request.contactId()
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLead(@PathVariable Long id) {

        leadService.deleteLead(id);
        return ResponseEntity.noContent().build();
    }
}
