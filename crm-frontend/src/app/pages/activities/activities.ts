
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ActivityService } from '../../services/activity.service';
import { LeadService } from '../../services/lead.service';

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
  showForm = false;
  editingId: number | null = null;

  errorMessage = '';
  successMessage = '';

  activityTypes = ['CALL', 'EMAIL', 'MEETING', 'TASK'];

  form: ActivityRequest = this.emptyForm();

  constructor(
    private activityService: ActivityService,
    private leadService: LeadService
  ) {}

  ngOnInit(): void {
    this.loadActivities();
    this.loadLeads();
  }

  private today(): string {
    const date = new Date();
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 10);
  }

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

  get pendingCount(): number {
    return this.activities.filter(
      activity => !activity.completedDate
    ).length;
  }

  get completedCount(): number {
    return this.activities.filter(
      activity => !!activity.completedDate
    ).length;
  }

  get overdueCount(): number {
    return this.activities.filter(
      activity => this.isOverdue(activity)
    ).length;
  }

  isOverdue(activity: Activity): boolean {
    return !activity.completedDate &&
      !!activity.dueDate &&
      activity.dueDate.slice(0, 10) < this.today();
  }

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
      ].some(value => value?.toLowerCase().includes(query));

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

  loadActivities(): void {
    this.loading = true;

    this.activityService.getAll().subscribe({
      next: data => {
        this.activities = data;
        this.loading = false;
      },
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Unable to load activities. Check the backend.';
        this.loading = false;
      }
    });
  }

  loadLeads(): void {
    this.leadService.getAll().subscribe({
      next: data => this.leads = data,
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Unable to load leads.';
      }
    });
  }

  getLeadName(activity: Activity): string {
    const contact = activity.lead?.contact;

    if (contact) {
      return `${contact.firstName} ${contact.lastName}`;
    }

    return `Lead #${activity.lead?.leadId ?? '—'}`;
  }

  openAddForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.showForm = true;
    this.clearMessages();
  }

  openEditForm(activity: Activity): void {
    if (activity.completedDate) {
      this.errorMessage = 'Completed activities cannot be edited here.';
      return;
    }

    this.editingId = activity.activityId;

    this.form = {
      leadId: activity.lead.leadId,
      type: activity.type,
      subject: activity.subject,
      dueDate: activity.dueDate?.slice(0, 10) || this.today(),
      outcome: activity.outcome || '',
      notes: activity.notes || ''
    };

    this.showForm = true;
    this.clearMessages();
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  saveActivity(): void {
    this.clearMessages();

    if (!this.form.leadId || this.form.leadId <= 0) {
      this.errorMessage = 'Please select a lead.';
      return;
    }

    const request: ActivityRequest = {
      ...this.form,
      subject: this.form.subject.trim(),
      outcome: this.form.outcome.trim(),
      notes: this.form.notes.trim()
    };

    const operation = this.editingId === null
      ? this.activityService.create(request)
      : this.activityService.update(this.editingId, request);

    operation.subscribe({
      next: () => {
        this.successMessage = this.editingId === null
          ? 'Activity created successfully.'
          : 'Activity updated successfully.';

        this.closeForm();
        this.loadActivities();
      },
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Unable to save activity. Check the entered details.';
      }
    });
  }

  markComplete(activity: Activity): void {
    if (activity.completedDate) {
      return;
    }

    const outcome = window.prompt(
      'Enter the activity outcome (optional):',
      activity.outcome || ''
    );

    if (outcome === null) {
      return;
    }

    this.activityService.complete(
      activity.activityId,
      outcome.trim()
    ).subscribe({
      next: () => {
        this.successMessage = 'Activity marked as completed.';
        this.loadActivities();
      },
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Unable to complete activity.';
      }
    });
  }

  deleteActivity(activity: Activity): void {
    if (!window.confirm(
      `Delete activity "${activity.subject}"?`
    )) {
      return;
    }

    this.activityService.delete(activity.activityId).subscribe({
      next: () => {
        this.successMessage = 'Activity deleted successfully.';
        this.loadActivities();
      },
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Unable to delete activity.';
      }
    });
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
