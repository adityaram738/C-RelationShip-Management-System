
package com.crm.backend.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.crm.backend.entity.Activity;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Long> {

    // Find activities associated with a lead
    List<Activity> findByLead_LeadId(Long leadId);

    // Find activities in due-date order
    List<Activity> findByLead_LeadIdOrderByDueDateAsc(Long leadId);

    // Find overdue activities that are not completed
    List<Activity> findByCompletedDateIsNullAndDueDateBefore(
            LocalDateTime currentDateTime
    );

    boolean existsByLead_LeadId(Long leadId);

    // Count activities that are not completed
    long countByCompletedDateIsNull();

// Find pending activities due within a date range
    List<Activity> findByCompletedDateIsNullAndDueDateBetweenOrderByDueDateAsc(
    LocalDateTime startDate,
    LocalDateTime endDate);

}
