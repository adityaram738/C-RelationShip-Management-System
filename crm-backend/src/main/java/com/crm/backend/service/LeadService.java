
package com.crm.backend.service;

import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.backend.entity.Company;
import com.crm.backend.entity.Contact;
import com.crm.backend.entity.Lead;
import com.crm.backend.repository.ActivityRepository;
import com.crm.backend.repository.CompanyRepository;
import com.crm.backend.repository.ContactRepository;
import com.crm.backend.repository.LeadRepository;
import com.crm.backend.repository.OpportunityRepository;

@Service
@Transactional
public class LeadService {

    private final LeadRepository leadRepository;
    private final CompanyRepository companyRepository;
    private final ContactRepository contactRepository;
    private final ActivityRepository activityRepository;
    private final OpportunityRepository opportunityRepository;

    public LeadService(
            LeadRepository leadRepository,
            CompanyRepository companyRepository,
            ContactRepository contactRepository,
            ActivityRepository activityRepository,
            OpportunityRepository opportunityRepository) {
        this.leadRepository = leadRepository;
        this.companyRepository = companyRepository;
        this.contactRepository = contactRepository;
        this.activityRepository = activityRepository;
        this.opportunityRepository = opportunityRepository;
    }

    @Transactional(readOnly = true)
    public List<Lead> getAllLeads() {
        return leadRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Lead getLeadById(Long id) {
        return leadRepository.findById(id)
                .orElseThrow(() ->
                    new NoSuchElementException("Lead not found: " + id));
    }

    @Transactional(readOnly = true)
    public List<Lead> getLeadsByStatus(String status) {
        return leadRepository.findByStatus(status);
    }

    @Transactional(readOnly = true)
    public List<Lead> getLeadsByCompany(Long companyId) {
        return leadRepository.findByCompany_CompanyId(companyId);
    }

    public Lead createLead(
            Lead lead, Long companyId, Long contactId) {

        Company company = getCompany(companyId);
        Contact contact = getOptionalContact(contactId, companyId);

        lead.setLeadId(null);
        lead.setCompany(company);
        lead.setContact(contact);

        if (lead.getCreatedDate() == null) {
            lead.setCreatedDate(LocalDate.now());
        }

        if (lead.getStatus() == null || lead.getStatus().isBlank()) {
            lead.setStatus("NEW");
        }

        return leadRepository.save(lead);
    }

    public Lead updateLead(
            Long id, Lead updated, Long companyId, Long contactId) {

        Lead lead = getLeadById(id);

        Company company = getCompany(companyId);
        Contact contact = getOptionalContact(contactId, companyId);

        lead.setCompany(company);
        lead.setContact(contact);
        lead.setLeadSource(updated.getLeadSource());
        lead.setAssignedTo(updated.getAssignedTo());
        lead.setStatus(updated.getStatus());
        lead.setRating(updated.getRating());
        lead.setNotes(updated.getNotes());

        return leadRepository.save(lead);
    }

    public void deleteLead(Long id) {
        Lead lead = getLeadById(id);

        boolean hasActivities =
                activityRepository.existsByLead_LeadId(id);

        boolean hasOpportunities =
                opportunityRepository.existsByLead_LeadId(id);

        if (hasActivities || hasOpportunities) {
            throw new IllegalStateException(
                "Cannot delete lead with activities or opportunities");
        }

        leadRepository.delete(lead);
    }

    private Company getCompany(Long companyId) {
        return companyRepository.findById(companyId)
                .orElseThrow(() ->
                    new NoSuchElementException("Company not found"));
    }

    private Contact getOptionalContact(
            Long contactId, Long companyId) {

        if (contactId == null) {
            return null;
        }

        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() ->
                    new NoSuchElementException("Contact not found"));

        if (!contact.getCompany().getCompanyId().equals(companyId)) {
            throw new IllegalArgumentException(
                "Contact does not belong to the selected company");
        }

        return contact;
    }
}
