
package com.crm.backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.backend.entity.Company;
import com.crm.backend.entity.Contact;
import com.crm.backend.repository.CompanyRepository;
import com.crm.backend.repository.ContactRepository;
import com.crm.backend.repository.LeadRepository;

@Service
@Transactional
public class ContactService {

    private final ContactRepository contactRepository;
    private final CompanyRepository companyRepository;
    private final LeadRepository leadRepository;

    public ContactService(
            ContactRepository contactRepository,
            CompanyRepository companyRepository,
            LeadRepository leadRepository) {
        this.contactRepository = contactRepository;
        this.companyRepository = companyRepository;
        this.leadRepository = leadRepository;
    }

    @Transactional(readOnly = true)
    public List<Contact> getAllContacts() {
        return contactRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Contact getContactById(Long id) {
        return contactRepository.findById(id)
                .orElseThrow(() ->
                    new NoSuchElementException("Contact not found: " + id));
    }

    @Transactional(readOnly = true)
    public List<Contact> getContactsByCompany(Long companyId) {
        return contactRepository.findByCompany_CompanyId(companyId);
    }

    public Contact createContact(Long companyId, Contact contact) {

        validateContact(contact);

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                    new NoSuchElementException("Company not found"));

        checkEmail(contact.getEmail(), null);

        contact.setContactId(null);
        contact.setCompany(company);
        contact.setEmail(normalizeEmail(contact.getEmail()));

        return contactRepository.save(contact);
    }

    public Contact updateContact(
            Long id, Long companyId, Contact updated) {

        validateContact(updated);

        Contact contact = getContactById(id);

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                    new NoSuchElementException("Company not found"));

        checkEmail(updated.getEmail(), id);

        contact.setCompany(company);
        contact.setFirstName(updated.getFirstName());
        contact.setLastName(updated.getLastName());
        contact.setDesignation(updated.getDesignation());
        contact.setEmail(normalizeEmail(updated.getEmail()));
        contact.setPhone(updated.getPhone());

        return contactRepository.save(contact);
    }

    public void deleteContact(Long id) {
        Contact contact = getContactById(id);

        if (leadRepository.existsByContact_ContactId(id)) {
            throw new IllegalStateException(
                "Cannot delete contact because it is linked to a lead");
        }

        contactRepository.delete(contact);
    }

    private void validateContact(Contact contact) {
        if (contact.getFirstName() == null ||
                contact.getFirstName().isBlank()) {
            throw new IllegalArgumentException("First name is required");
        }

        if (contact.getLastName() == null ||
                contact.getLastName().isBlank()) {
            throw new IllegalArgumentException("Last name is required");
        }
    }

    private void checkEmail(String email, Long currentId) {
        String normalized = normalizeEmail(email);

        if (normalized == null) {
            return;
        }

        boolean exists = currentId == null
                ? contactRepository.existsByEmailIgnoreCase(normalized)
                : contactRepository.existsByEmailIgnoreCaseAndContactIdNot(
                    normalized, currentId);

        if (exists) {
            throw new IllegalArgumentException(
                "Email address is already registered");
        }
    }

    private String normalizeEmail(String email) {
        return email == null || email.isBlank()
                ? null : email.trim().toLowerCase();
    }
}
