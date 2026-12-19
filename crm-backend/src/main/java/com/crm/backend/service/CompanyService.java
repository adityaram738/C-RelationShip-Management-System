
package com.crm.backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.backend.entity.Company;
import com.crm.backend.repository.CompanyRepository;
import com.crm.backend.repository.ContactRepository;
import com.crm.backend.repository.LeadRepository;

@Service
@Transactional
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final ContactRepository contactRepository;
    private final LeadRepository leadRepository;

    public CompanyService(
            CompanyRepository companyRepository,
            ContactRepository contactRepository,
            LeadRepository leadRepository) {
        this.companyRepository = companyRepository;
        this.contactRepository = contactRepository;
        this.leadRepository = leadRepository;
    }

    @Transactional(readOnly = true)
    public List<Company> getAllCompanies() {
        return companyRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Company getCompanyById(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() ->
                    new NoSuchElementException("Company not found: " + id));
    }

    public Company createCompany(Company company) {
        if (company.getCompanyName() == null ||
                company.getCompanyName().isBlank()) {
            throw new IllegalArgumentException("Company name is required");
        }

        company.setCompanyId(null);
        return companyRepository.save(company);
    }

    public Company updateCompany(Long id, Company updated) {
        Company company = getCompanyById(id);

        if (updated.getCompanyName() == null ||
                updated.getCompanyName().isBlank()) {
            throw new IllegalArgumentException("Company name is required");
        }

        company.setCompanyName(updated.getCompanyName());
        company.setIndustry(updated.getIndustry());
        company.setWebsite(updated.getWebsite());
        company.setCity(updated.getCity());
        company.setPhone(updated.getPhone());
        company.setStatus(updated.getStatus());

        return companyRepository.save(company);
    }

    public void deleteCompany(Long id) {
        Company company = getCompanyById(id);

        boolean hasContacts =
                contactRepository.existsByCompany_CompanyId(id);

        boolean hasLeads =
                leadRepository.existsByCompany_CompanyId(id);

        if (hasContacts || hasLeads) {
            throw new IllegalStateException(
                "Cannot delete company with associated contacts or leads");
        }

        companyRepository.delete(company);
    }
}
