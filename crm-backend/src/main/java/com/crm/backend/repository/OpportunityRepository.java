
package com.crm.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.crm.backend.entity.Opportunity;

@Repository
public interface OpportunityRepository extends JpaRepository<Opportunity, Long> {

    // Find opportunities associated with a lead
    List<Opportunity> findByLead_LeadId(Long leadId);

    // Find opportunities by pipeline stage
    List<Opportunity> findByStage(String stage);

    @Query("SELECT o.stage, COUNT(o) FROM Opportunity o GROUP BY o.stage")
    List<Object[]> countOpportunitiesGroupedByStage();

    boolean existsByLead_LeadId(Long leadId);

}
