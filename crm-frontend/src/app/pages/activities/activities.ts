
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ActivityService } from '../../services/activity.service';
import { LeadService } from '../../services/lead.service';
import { downloadCsv } from '../../shared/csv-export';

import type {
  Activity,
  ActivityRequest
} from '../../services/activity.service';

import type {
  Lead
} from '../../services/lead.service';

@Component({
  selector: 'app-activities',
  imports: [CommonModule, FormsModule],
  templateUrl: './activities.html',
  styleUrl: './activities.css'
})
export class Activities implements OnInit {

  activities: Activity[] = [];
  leads: Lead[] = [];

  searchText = '';
  statusFilter = 'ALL';

  loading = false;
  saving = false;

  showForm = false;
  editingId: number | null = null;

  errorMessage = '';
  successMessage = '';

  activityTypes = ['CALL', 'EMAIL', 'MEETING', 'TASK'];

  form: ActivityRequest = this.emptyForm();

  constructor(
    private activityService: ActivityService,
    private leadService: LeadService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadActivities();
    this.loadLeads();
  }

  // Today's date in local format.
  private today(): string {
    const date = new Date();

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 10);
  }

  // Empty form.
  emptyForm(): ActivityRequest {
    return {
      leadId: 0,
      type: 'CALL',
      subject: '',
      dueDate: this.today(),
      outcome: '',
      notes: ''
    };
  }

  // Pending activity count.
  get pendingCount(): number {
    return this.activities.filter(
      activity => !activity.completedDate
    ).length;
  }

  // Completed activity count.
  get completedCount(): number {
    return this.activities.filter(
      activity => !!activity.completedDate
    ).length;
  }

  // Overdue activity count.
  get overdueCount(): number {
    return this.activities.filter(
      activity => this.isOverdue(activity)
    ).length;
  }

  // Check whether an activity is overdue.
  isOverdue(activity: Activity): boolean {
    return (
      !activity.completedDate &&
      !!activity.dueDate &&
      activity.dueDate.slice(0, 10) < this.today()
    );
  }

  // Search and filter activities.
  get filteredActivities(): Activity[] {
    const query = this.searchText.trim().toLowerCase();

    return this.activities.filter(activity => {

      const leadName = activity.lead?.contact
        ? `${activity.lead.contact.firstName} ${activity.lead.contact.lastName}`.toLowerCase()
        : '';

      const companyName =
        activity.lead?.company?.companyName?.toLowerCase() || '';

      const matchesSearch = [
        activity.subject,
        activity.type,
        activity.outcome,
        leadName,
        companyName,
        activity.notes
      ].some(value =>
        value?.toLowerCase().includes(query)
      );

      let matchesStatus = true;

      if (this.statusFilter === 'PENDING') {
        matchesStatus = !activity.completedDate;
      } else if (this.statusFilter === 'COMPLETED') {
        matchesStatus = !!activity.completedDate;
      } else if (this.statusFilter === 'OVERDUE') {
        matchesStatus = this.isOverdue(activity);
      }

      return matchesSearch && matchesStatus;
    });
  }

  // Export only the activities currently visible after search and status filtering.
  exportActivities(): void {
    const rows = this.filteredActivities.map(activity => {
      const contactName = activity.lead?.contact
        ? `${activity.lead.contact.firstName} ${activity.lead.contact.lastName}`.trim()
        : '';
      const status = activity.completedDate
        ? 'COMPLETED'
        : this.isOverdue(activity) ? 'OVERDUE' : 'PENDING';

      return [
        activity.activityId,
        activity.subject,
        activity.type,
        activity.lead?.leadId ?? '',
        contactName,
        activity.lead?.company?.companyName || '',
        activity.dueDate,
        activity.completedDate || '',
        status,
        activity.outcome || '',
        activity.notes || ''
      ];
    });

    downloadCsv(
      'crm-activities',
      ['Activity ID', 'Subject', 'Type', 'Lead ID', 'Related Contact', 'Company', 'Due Date', 'Completed Date', 'Status', 'Outcome', 'Notes'],
      rows
    );
  }

  // Load all activities.
  loadActivities(): void {

    this.loading = true;
    this.errorMessage = '';

    this.cdr.markForCheck();

    this.activityService.getAll().subscribe({

      next: data => {

        this.activities = Array.isArray(data) ? data : [];

        this.loading = false;

        console.log('Activities loaded successfully:', this.activities);

        this.cdr.markForCheck();
      },

      error: err => {

        console.error('Activity API error:', err);

        this.loading = false;

        if (err?.name === 'TimeoutError') {
          this.errorMessage =
            'The Activities API took too long to respond. Check whether Spring Boot is running.';
        } else {
          this.errorMessage =
            err?.error?.message ||
            'Unable to load activities. Check the backend connection.';
        }

        this.cdr.markForCheck();
      }

    });
  }

  // Load leads for the activity dropdown.
  loadLeads(): void {

    this.leadService.getAll().subscribe({

      next: data => {
        this.leads = Array.isArray(data) ? data : [];
        this.cdr.markForCheck();
      },

      error: err => {

        console.error('Lead loading error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to load leads.';

        this.cdr.markForCheck();
      }

    });
  }

  // Get the contact name associated with an activity.
  getLeadName(activity: Activity): string {

    const contact = activity.lead?.contact;

    if (contact) {
      return `${contact.firstName} ${contact.lastName}`;
    }

    return `Lead #${activity.lead?.leadId ?? '—'}`;
  }

  // Open add form.
  openAddForm(): void {

    if (this.saving) {
      return;
    }

    this.editingId = null;
    this.form = this.emptyForm();

    this.clearMessages();

    this.showForm = true;
    this.cdr.markForCheck();
  }

  // Open edit form.
  openEditForm(activity: Activity): void {

    if (this.saving) {
      return;
    }

    if (activity.completedDate) {
      this.errorMessage =
        'Completed activities cannot be edited here.';

      this.cdr.markForCheck();
      return;
    }

    this.editingId = activity.activityId;

    this.form = {
      leadId: activity.lead?.leadId ?? 0,
      type: activity.type,
      subject: activity.subject,
      dueDate: activity.dueDate?.slice(0, 10) || this.today(),
      outcome: activity.outcome || '',
      notes: activity.notes || ''
    };

    this.clearMessages();

    this.showForm = true;
    this.cdr.markForCheck();
  }

  // Close form.
  closeForm(): void {

    if (this.saving) {
      return;
    }

    this.showForm = false;
    this.editingId = null;

    this.cdr.markForCheck();
  }

  // Create or update activity.
  saveActivity(): void {

    // Prevent repeated clicks.
    if (this.saving) {
      return;
    }

    this.clearMessages();

    if (!this.form.leadId || this.form.leadId <= 0) {
      this.errorMessage = 'Please select a lead.';
      this.cdr.markForCheck();
      return;
    }

    if (!this.form.subject.trim()) {
      this.errorMessage = 'Activity subject is required.';
      this.cdr.markForCheck();
      return;
    }

    if (!this.form.dueDate) {
      this.errorMessage = 'Please select a due date.';
      this.cdr.markForCheck();
      return;
    }

    const request: ActivityRequest = {
      ...this.form,
      subject: this.form.subject.trim(),
      outcome: this.form.outcome.trim(),
      notes: this.form.notes.trim()
    };

    const isCreating = this.editingId === null;

    const operation = isCreating
      ? this.activityService.create(request)
      : this.activityService.update(this.editingId!, request);

    this.saving = true;
    this.cdr.markForCheck();

    operation.subscribe({

      next: () => {

        this.saving = false;

        this.successMessage = isCreating
          ? 'Activity created successfully.'
          : 'Activity updated successfully.';

        this.showForm = false;
        this.editingId = null;

        this.cdr.markForCheck();

        this.loadActivities();
      },

      error: err => {

        console.error('Save activity error:', err);

        this.saving = false;

        this.errorMessage =
          err?.error?.message ||
          'Unable to save activity. Check the entered details.';

        this.cdr.markForCheck();
      }

    });
  }

  // Mark activity as completed.
  markComplete(activity: Activity): void {

    if (activity.completedDate || this.saving) {
      return;
    }

    const outcome = window.prompt(
      'Enter the activity outcome (optional):',
      activity.outcome || ''
    );

    if (outcome === null) {
      return;
    }

    this.saving = true;
    this.clearMessages();

    this.cdr.markForCheck();

    this.activityService.complete(
      activity.activityId,
      outcome.trim()
    ).subscribe({

      next: () => {

        this.saving = false;

        this.successMessage =
          'Activity marked as completed.';

        this.cdr.markForCheck();

        this.loadActivities();
      },

      error: err => {

        console.error('Complete activity error:', err);

        this.saving = false;

        this.errorMessage =
          err?.error?.message ||
          'Unable to complete activity.';

        this.cdr.markForCheck();
      }

    });
  }

  // Delete activity.
  deleteActivity(activity: Activity): void {

    if (this.saving) {
      return;
    }

    const confirmed = window.confirm(
      `Delete activity "${activity.subject}"?`
    );

    if (!confirmed) {
      return;
    }

    this.saving = true;
    this.clearMessages();

    this.cdr.markForCheck();

    this.activityService.delete(
      activity.activityId
    ).subscribe({

      next: () => {

        this.saving = false;

        this.successMessage =
          'Activity deleted successfully.';

        this.cdr.markForCheck();

        this.loadActivities();
      },

      error: err => {

        console.error('Delete activity error:', err);

        this.saving = false;

        this.errorMessage =
          err?.error?.message ||
          'Unable to delete activity.';

        this.cdr.markForCheck();
      }

    });
  }

  // Clear messages.
  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

}
