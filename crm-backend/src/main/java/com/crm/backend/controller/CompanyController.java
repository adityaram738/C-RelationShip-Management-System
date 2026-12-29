
package com.crm.backend.controller;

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

import com.crm.backend.entity.Company;
import com.crm.backend.service.CompanyService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/companies")
@CrossOrigin(origins = "http://localhost:4200")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    public record CompanyRequest(
        @NotBlank @Size(max = 150) String companyName,
        @Size(max = 100) String industry,
        @Size(max = 255) String website,
        @Size(max = 100) String city,
        @Pattern(
            regexp = "^(?:[0-9]{10})?$",
            message = "Phone number must contain exactly 10 digits."
        ) String phone,
        @Size(max = 20) String status
    ) {
        public Company toEntity() {
            Company company = new Company();
            company.setCompanyName(companyName);
            company.setIndustry(industry);
            company.setWebsite(website);
            company.setCity(city);
            company.setPhone(phone);
            company.setStatus(status == null ? "ACTIVE" : status);
            return company;
        }
    }

    // GET all companies
    @GetMapping
    public List<Company> getAllCompanies() {
        return companyService.getAllCompanies();
    }

    // GET company by ID
    @GetMapping("/{id}")
    public Company getCompanyById(@PathVariable Long id) {
        return companyService.getCompanyById(id);
    }

    // CREATE company
    @PostMapping
    public ResponseEntity<Company> createCompany(
            @Valid @RequestBody CompanyRequest request) {

        Company saved = companyService.createCompany(
            request.toEntity()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // UPDATE company
    @PutMapping("/{id}")
    public Company updateCompany(
            @PathVariable Long id,
            @Valid @RequestBody CompanyRequest request) {

        return companyService.updateCompany(
            id, request.toEntity()
        );
    }

    // DELETE company
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCompany(@PathVariable Long id) {

        companyService.deleteCompany(id);
        return ResponseEntity.noContent().build();
    }
}
