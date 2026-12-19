
package com.crm.backend.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.backend.entity.Lead;
import com.crm.backend.entity.Opportunity;
import com.crm.backend.repository.LeadRepository;
import com.crm.backend.repository.OpportunityRepository;

@Service
@Transactional
public class OpportunityService {

    private final OpportunityRepository opportunityRepository;
    private final LeadRepository leadRepository;

    public OpportunityService(
            OpportunityRepository opportunityRepository,
            LeadRepository leadRepository) {
        this.opportunityRepository = opportunityRepository;
        this.leadRepository = leadRepository;
    }

    @Transactional(readOnly = true)
    public List<Opportunity> getAllOpportunities() {
        return opportunityRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Opportunity getOpportunityById(Long id) {
        return opportunityRepository.findById(id)
                .orElseThrow(() ->
                    new NoSuchElementException(
                        "Opportunity not found: " + id));
    }

    @Transactional(readOnly = true)
    public List<Opportunity> getOpportunitiesByLead(Long leadId) {
        return opportunityRepository.findByLead_LeadId(leadId);
    }

    @Transactional(readOnly = true)
    public List<Opportunity> getOpportunitiesByStage(String stage) {
        return opportunityRepository.findByStage(stage);
    }

    public Opportunity createOpportunity(
            Long leadId, Opportunity opportunity) {

        validateOpportunity(opportunity);

        Lead lead = getQualifiedLead(leadId);

        opportunity.setOpportunityId(null);
        opportunity.setLead(lead);

        return opportunityRepository.save(opportunity);
    }

    public Opportunity updateOpportunity(
            Long id, Long leadId, Opportunity updated) {

        validateOpportunity(updated);

        Opportunity opportunity = getOpportunityById(id);
        Lead lead = getQualifiedLead(leadId);

        opportunity.setLead(lead);
        opportunity.setOpportunityName(updated.getOpportunityName());
        opportunity.setEstimatedValue(updated.getEstimatedValue());
        opportunity.setExpectedCloseDate(updated.getExpectedCloseDate());
        opportunity.setStage(updated.getStage());
        opportunity.setProbability(updated.getProbability());

        return opportunityRepository.save(opportunity);
    }

    public void deleteOpportunity(Long id) {
        Opportunity opportunity = getOpportunityById(id);
        opportunityRepository.delete(opportunity);
    }

    private Lead getQualifiedLead(Long leadId) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() ->
                    new NoSuchElementException("Lead not found"));

        if (!"QUALIFIED".equalsIgnoreCase(lead.getStatus())) {
            throw new IllegalStateException(
                "Only qualified leads can generate opportunities");
        }

        return lead;
    }

    private void validateOpportunity(Opportunity opportunity) {

        if (opportunity.getOpportunityName() == null ||
                opportunity.getOpportunityName().isBlank()) {
            throw new IllegalArgumentException(
                "Opportunity name is required");
        }

        BigDecimal value = opportunity.getEstimatedValue();

        if (value == null || value.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                "Estimated value cannot be null or negative");
        }

        if (opportunity.getExpectedCloseDate() == null) {
            throw new IllegalArgumentException(
                "Expected close date is required");
        }

        BigDecimal probability = opportunity.getProbability();

        if (probability == null ||
                probability.compareTo(BigDecimal.ZERO) < 0 ||
                probability.compareTo(new BigDecimal("100")) > 0) {
            throw new IllegalArgumentException(
                "Probability must be between 0 and 100");
        }
    }
}
