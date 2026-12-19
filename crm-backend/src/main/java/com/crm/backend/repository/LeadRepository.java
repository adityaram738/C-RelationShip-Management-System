
package com.crm.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.crm.backend.entity.Lead;


@Repository
public interface LeadRepository extends JpaRepository<Lead, Long> {

    // Find leads belonging to a company
    List<Lead> findByCompany_CompanyId(Long companyId);

    // Find leads associated with a contact
    List<Lead> findByContact_ContactId(Long contactId);

    @Query("SELECT l.status, COUNT(l) FROM Lead l GROUP BY l.status") 
    List<Object[]> countLeadsGroupedByStatus();

    // Find leads by status
    List<Lead> findByStatus(String status);

    boolean existsByCompany_CompanyId(Long companyId);
    
    boolean existsByContact_ContactId(Long contactId);

}
