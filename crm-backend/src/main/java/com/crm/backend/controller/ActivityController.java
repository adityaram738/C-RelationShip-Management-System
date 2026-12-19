
package com.crm.backend.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.crm.backend.entity.Activity;
import com.crm.backend.service.ActivityService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/activities")
@CrossOrigin(origins = "http://localhost:4200")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    public record ActivityRequest(
        @NotNull Long leadId,
        @NotBlank @Size(max = 50) String activityType,
        @NotBlank @Size(max = 200) String subject,
        @NotNull LocalDateTime dueDate,
        LocalDateTime completedDate,
        @Size(max = 255) String outcome,
        String notes
    ) {
        public Activity toEntity() {
            Activity activity = new Activity();
            activity.setActivityType(activityType);
            activity.setSubject(subject);
            activity.setDueDate(dueDate);
            activity.setCompletedDate(completedDate);
            activity.setOutcome(outcome);
            activity.setNotes(notes);
            return activity;
        }
    }

    public record CompletionRequest(
        @NotBlank String outcome
    ) {
    }

    @GetMapping
    public List<Activity> getAllActivities() {
        return activityService.getAllActivities();
    }

    @GetMapping("/{id}")
    public Activity getActivityById(@PathVariable Long id) {
        return activityService.getActivityById(id);
    }

    @GetMapping("/by-lead/{leadId}")
    public List<Activity> getActivitiesByLead(
            @PathVariable Long leadId) {

        return activityService.getActivitiesByLead(leadId);
    }

    @GetMapping("/overdue")
    public List<Activity> getOverdueActivities() {
        return activityService.getOverdueActivities();
    }

    @PostMapping
    public ResponseEntity<Activity> createActivity(
            @Valid @RequestBody ActivityRequest request) {

        Activity saved = activityService.createActivity(
            request.leadId(), request.toEntity()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public Activity updateActivity(
            @PathVariable Long id,
            @Valid @RequestBody ActivityRequest request) {

        return activityService.updateActivity(
            id, request.leadId(), request.toEntity()
        );
    }

    @PatchMapping("/{id}/complete")
    public Activity completeActivity(
            @PathVariable Long id,
            @Valid @RequestBody CompletionRequest request) {

        return activityService.completeActivity(
            id, request.outcome()
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteActivity(@PathVariable Long id) {

        activityService.deleteActivity(id);
        return ResponseEntity.noContent().build();
    }
}
