
package com.crm.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.crm.backend.entity.Company;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {

}
