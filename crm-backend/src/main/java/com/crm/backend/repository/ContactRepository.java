
package com.crm.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.crm.backend.entity.Contact;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {

    // Find all contacts belonging to a company
    List<Contact> findByCompany_CompanyId(Long companyId);

    boolean existsByCompany_CompanyId(Long companyId);
    
    boolean existsByEmailIgnoreCase(String email);
    
    boolean existsByEmailIgnoreCaseAndContactIdNot(
    String email, Long contactId);

}

