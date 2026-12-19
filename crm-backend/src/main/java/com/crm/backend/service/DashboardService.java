
package com.crm.backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.backend.dto.DashboardSummary;
import com.crm.backend.dto.DashboardSummary.ActivityItem;
import com.crm.backend.dto.DashboardSummary.PipelineSummary;
import com.crm.backend.entity.Activity;
import com.crm.backend.entity.Opportunity;
import com.crm.backend.repository.ActivityRepository;
import com.crm.backend.repository.CompanyRepository;
import com.crm.backend.repository.ContactRepository;
import com.crm.backend.repository.LeadRepository;
import com.crm.backend.repository.OpportunityRepository;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final CompanyRepository companyRepository;
    private final ContactRepository contactRepository;
    private final LeadRepository leadRepository;
    private final ActivityRepository activityRepository;
    private final OpportunityRepository opportunityRepository;

    public DashboardService(
            CompanyRepository companyRepository,
            ContactRepository contactRepository,
            LeadRepository leadRepository,
            ActivityRepository activityRepository,
            OpportunityRepository opportunityRepository) {

        this.companyRepository = companyRepository;
        this.contactRepository = contactRepository;
        this.leadRepository = leadRepository;
        this.activityRepository = activityRepository;
        this.opportunityRepository = opportunityRepository;
    }

    // Complete dashboard summary
    public DashboardSummary getDashboardSummary() {

        LocalDateTime now = LocalDateTime.now();

        List<Activity> overdue =
            activityRepository
                .findByCompletedDateIsNullAndDueDateBefore(now);

        List<Activity> upcoming =
            activityRepository
                .findByCompletedDateIsNullAndDueDateBetweenOrderByDueDateAsc(
                    now, now.plusDays(7)
                );

        List<Opportunity> opportunities =
            opportunityRepository.findAll();

        long totalActivities = activityRepository.count();
        long pendingActivities =
            activityRepository.countByCompletedDateIsNull();

        long completedActivities =
            totalActivities - pendingActivities;

        BigDecimal totalValue = calculateTotalValue(opportunities);
        BigDecimal weightedValue =
            calculateWeightedValue(opportunities);

        return new DashboardSummary(

            companyRepository.count(),
            contactRepository.count(),
            leadRepository.count(),

            convertCounts(
                leadRepository.countLeadsGroupedByStatus()
            ),

            totalActivities,
            pendingActivities,
            completedActivities,
            overdue.size(),

            opportunities.size(),

            convertCounts(
                opportunityRepository
                    .countOpportunitiesGroupedByStage()
            ),

            totalValue,
            weightedValue,

            convertActivities(upcoming),
            convertActivities(overdue)
        );
    }

    // Lead statistics
    public Map<String, Long> getLeadStatistics() {
        return convertCounts(
            leadRepository.countLeadsGroupedByStatus()
        );
    }

    // Sales pipeline statistics
    public PipelineSummary getPipelineSummary() {

        List<Opportunity> opportunities =
            opportunityRepository.findAll();

        return new PipelineSummary(
            opportunities.size(),

            convertCounts(
                opportunityRepository
                    .countOpportunitiesGroupedByStage()
            ),

            calculateTotalValue(opportunities),
            calculateWeightedValue(opportunities)
        );
    }

    // Convert grouped database results into a map
    private Map<String, Long> convertCounts(List<Object[]> rows) {

        Map<String, Long> result = new LinkedHashMap<>();

        for (Object[] row : rows) {

            String name = row[0] == null
                ? "UNSPECIFIED"
                : row[0].toString();

            Long count = ((Number) row[1]).longValue();

            result.put(name, count);
        }

        return result;
    }

    // Calculate total opportunity value
    private BigDecimal calculateTotalValue(
            List<Opportunity> opportunities) {

        return opportunities.stream()
            .map(Opportunity::getEstimatedValue)
            .filter(Objects::nonNull)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // Calculate probability-weighted pipeline value
    private BigDecimal calculateWeightedValue(
            List<Opportunity> opportunities) {

        BigDecimal total = BigDecimal.ZERO;

        for (Opportunity opportunity : opportunities) {

            BigDecimal value = opportunity.getEstimatedValue();
            BigDecimal probability = opportunity.getProbability();

            if (value != null && probability != null) {

                BigDecimal weighted = value
                    .multiply(probability)
                    .divide(
                        new BigDecimal("100"),
                        2,
                        RoundingMode.HALF_UP
                    );

                total = total.add(weighted);
            }
        }

        return total;
    }

    // Convert Activity entities into simple dashboard DTOs
    private List<ActivityItem> convertActivities(
            List<Activity> activities) {

        return activities.stream()
            .map(activity -> new ActivityItem(
                activity.getActivityId(),
                activity.getLead().getLeadId(),
                activity.getActivityType(),
                activity.getSubject(),
                activity.getDueDate()
            ))
            .toList();
    }
}
