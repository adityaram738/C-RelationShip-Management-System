
package com.crm.backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.crm.backend.entity.Activity;
import com.crm.backend.entity.Lead;
import com.crm.backend.repository.ActivityRepository;
import com.crm.backend.repository.LeadRepository;

@Service
@Transactional
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final LeadRepository leadRepository;

    public ActivityService(
            ActivityRepository activityRepository,
            LeadRepository leadRepository) {
        this.activityRepository = activityRepository;
        this.leadRepository = leadRepository;
    }

    @Transactional(readOnly = true)
    public List<Activity> getAllActivities() {
        return activityRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Activity getActivityById(Long id) {
        return activityRepository.findById(id)
                .orElseThrow(() ->
                    new NoSuchElementException("Activity not found: " + id));
    }

    @Transactional(readOnly = true)
    public List<Activity> getActivitiesByLead(Long leadId) {
        return activityRepository.findByLead_LeadIdOrderByDueDateAsc(
                leadId);
    }

    @Transactional(readOnly = true)
    public List<Activity> getOverdueActivities() {
        return activityRepository
                .findByCompletedDateIsNullAndDueDateBefore(
                    LocalDateTime.now());
    }

    public Activity createActivity(Long leadId, Activity activity) {

        validateActivity(activity);

        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() ->
                    new NoSuchElementException("Lead not found"));

        activity.setActivityId(null);
        activity.setLead(lead);

        return activityRepository.save(activity);
    }

    public Activity updateActivity(
            Long id, Long leadId, Activity updated) {

        validateActivity(updated);

        Activity activity = getActivityById(id);

        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() ->
                    new NoSuchElementException("Lead not found"));

        activity.setLead(lead);
        activity.setActivityType(updated.getActivityType());
        activity.setSubject(updated.getSubject());
        activity.setDueDate(updated.getDueDate());
        activity.setCompletedDate(updated.getCompletedDate());
        activity.setOutcome(updated.getOutcome());
        activity.setNotes(updated.getNotes());

        return activityRepository.save(activity);
    }

    public Activity completeActivity(Long id, String outcome) {

        Activity activity = getActivityById(id);

        if (outcome == null || outcome.isBlank()) {
            throw new IllegalArgumentException(
                "Activity outcome is required");
        }

        activity.setCompletedDate(LocalDateTime.now());
        activity.setOutcome(outcome);

        return activityRepository.save(activity);
    }

    public void deleteActivity(Long id) {
        Activity activity = getActivityById(id);
        activityRepository.delete(activity);
    }

    private void validateActivity(Activity activity) {
        if (activity.getActivityType() == null ||
                activity.getActivityType().isBlank()) {
            throw new IllegalArgumentException(
                "Activity type is required");
        }

        if (activity.getSubject() == null ||
                activity.getSubject().isBlank()) {
            throw new IllegalArgumentException(
                "Activity subject is required");
        }

        if (activity.getDueDate() == null) {
            throw new IllegalArgumentException(
                "Activity due date is required");
        }
    }
}
