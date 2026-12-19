
package com.crm.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public record DashboardSummary(
    long totalCompanies,
    long totalContacts,
    long totalLeads,
    Map<String, Long> leadsByStatus,

    long totalActivities,
    long pendingActivities,
    long completedActivities,
    long overdueActivities,

    long totalOpportunities,
    Map<String, Long> opportunitiesByStage,

    BigDecimal totalPipelineValue,
    BigDecimal weightedPipelineValue,

    List<ActivityItem> upcomingActivities,
    List<ActivityItem> overdueActivityItems
) {

    public record ActivityItem(
        Long activityId,
        Long leadId,
        String activityType,
        String subject,
        LocalDateTime dueDate
    ) {}

    public record PipelineSummary(
        long totalOpportunities,
        Map<String, Long> opportunitiesByStage,
        BigDecimal totalPipelineValue,
        BigDecimal weightedPipelineValue
    ) {}
}
