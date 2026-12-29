
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { OpportunityService } from '../../services/opportunity.service';
import { LeadService } from '../../services/lead.service';
import { downloadCsv } from '../../shared/csv-export';

import type {
  Opportunity,
  OpportunityRequest
} from '../../services/opportunity.service';

import type {
  Lead
} from '../../services/lead.service';

@Component({
  selector: 'app-opportunities',
  imports: [CommonModule, FormsModule],
  templateUrl: './opportunities.html',
  styleUrl: './opportunities.css'
})
export class Opportunities implements OnInit {

  opportunities: Opportunity[] = [];
  leads: Lead[] = [];

  searchText = '';
  stageFilter = 'ALL';

  loading = false;
  showForm = false;
  editingId: number | null = null;

  errorMessage = '';
  successMessage = '';

  stages = [
    'PROSPECTING',
    'QUALIFICATION',
    'PROPOSAL',
    'NEGOTIATION',
    'CLOSED_WON',
    'CLOSED_LOST'
  ];

  form: OpportunityRequest = this.emptyForm();

  constructor(
    private opportunityService: OpportunityService,
    private leadService: LeadService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOpportunities();
    this.loadLeads();
  }

  private today(): string {
    const date = new Date();

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 10);
  }

  emptyForm(): OpportunityRequest {
    return {
      leadId: 0,
      opportunityName: '',
      estimatedValue: 0,
      expectedCloseDate: this.today(),
      stage: 'PROSPECTING',
      probability: 25
    };
  }

  // Get qualified leads only.
  get qualifiedLeads(): Lead[] {
    return this.leads.filter(
      lead => lead.status?.toUpperCase() === 'QUALIFIED'
    );
  }

  // Get active opportunities.
  get activeOpportunities(): Opportunity[] {
    return this.opportunities.filter(
      opportunity => !this.isClosed(opportunity)
    );
  }

  isClosed(opportunity: Opportunity): boolean {
    const stage = opportunity.stage?.toUpperCase();

    return stage === 'CLOSED_WON' ||
           stage === 'CLOSED_LOST';
  }

  // Total value of all opportunities.
  get totalValue(): number {
    return this.opportunities.reduce(
      (total, item) =>
        total + Number(item.estimatedValue || 0),
      0
    );
  }

  // Open pipeline value.
  get pipelineValue(): number {
    return this.activeOpportunities.reduce(
      (total, item) =>
        total + Number(item.estimatedValue || 0),
      0
    );
  }

  // Probability-weighted pipeline value.
  get weightedPipelineValue(): number {
    return this.activeOpportunities.reduce(
      (total, item) =>
        total +
        (
          Number(item.estimatedValue || 0) *
          Number(item.probability || 0) / 100
        ),
      0
    );
  }

  // Number of deals won.
  get wonCount(): number {
    return this.opportunities.filter(
      item => item.stage?.toUpperCase() === 'CLOSED_WON'
    ).length;
  }

  // Search and stage filtering.
  get filteredOpportunities(): Opportunity[] {
    const query = this.searchText.trim().toLowerCase();

    return this.opportunities.filter(opportunity => {

      const companyName =
        opportunity.lead?.company?.companyName?.toLowerCase() || '';

      const leadName = opportunity.lead?.contact
        ? `${opportunity.lead.contact.firstName} ${opportunity.lead.contact.lastName}`.toLowerCase()
        : '';

      const matchesSearch = [
        opportunity.opportunityName,
        companyName,
        leadName,
        opportunity.stage
      ].some(value =>
        value?.toLowerCase().includes(query)
      );

      const matchesStage =
        this.stageFilter === 'ALL' ||
        opportunity.stage?.toUpperCase() === this.stageFilter;

      return matchesSearch && matchesStage;
    });
  }

  // Export only the opportunities currently visible after search and stage filtering.
  exportOpportunities(): void {
    const rows = this.filteredOpportunities.map(opportunity => {
      const contactName = opportunity.lead?.contact
        ? `${opportunity.lead.contact.firstName} ${opportunity.lead.contact.lastName}`.trim()
        : '';

      return [
        opportunity.opportunityId,
        opportunity.opportunityName,
        opportunity.lead?.leadId ?? '',
        contactName,
        opportunity.lead?.company?.companyName || '',
        opportunity.estimatedValue,
        opportunity.expectedCloseDate,
        opportunity.stage,
        opportunity.probability
      ];
    });

    downloadCsv(
      'crm-opportunities',
      ['Opportunity ID', 'Opportunity Name', 'Lead ID', 'Related Contact', 'Company', 'Estimated Value (INR)', 'Expected Close Date', 'Stage', 'Probability (%)'],
      rows
    );
  }

  // Load opportunities.
  loadOpportunities(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.opportunityService.getAll().subscribe({

      next: data => {
        this.opportunities = data;
        this.loading = false;

        console.log('Opportunities loaded:', data);

        this.cdr.markForCheck();
      },

      error: err => {
        console.error('Opportunity API error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to load opportunities. Check the backend.';

        this.loading = false;
        this.cdr.markForCheck();
      }

    });
  }

  // Load leads.
  loadLeads(): void {
    this.leadService.getAll().subscribe({

      next: data => {
        this.leads = data;
        this.cdr.markForCheck();
      },

      error: err => {
        console.error('Lead API error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to load leads.';

        this.cdr.markForCheck();
      }

    });
  }

  // Display related contact name.
  getLeadName(opportunity: Opportunity): string {
    const contact = opportunity.lead?.contact;

    if (contact) {
      return `${contact.firstName} ${contact.lastName}`;
    }

    return `Lead #${opportunity.lead?.leadId ?? '—'}`;
  }

  // Format stage names.
  formatStage(stage: string): string {
    return (stage || '').replaceAll('_', ' ');
  }

  // Open add form.
  openAddForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();

    this.showForm = true;
    this.clearMessages();
  }

  // Open edit form.
  openEditForm(opportunity: Opportunity): void {
    this.editingId = opportunity.opportunityId;

    this.form = {
      leadId: opportunity.lead.leadId,
      opportunityName: opportunity.opportunityName,
      estimatedValue: Number(opportunity.estimatedValue),
      expectedCloseDate:
        opportunity.expectedCloseDate?.slice(0, 10) || this.today(),
      stage: opportunity.stage,
      probability: Number(opportunity.probability)
    };

    this.showForm = true;
    this.clearMessages();
  }

  // Close form.
  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  // Create or update opportunity.
  saveOpportunity(): void {
    this.clearMessages();

    if (!this.form.leadId || this.form.leadId <= 0) {
      this.errorMessage = 'Please select a qualified lead.';
      return;
    }

    if (!this.form.opportunityName.trim()) {
      this.errorMessage = 'Opportunity name is required.';
      return;
    }

    if (this.form.estimatedValue < 0) {
      this.errorMessage = 'Estimated value cannot be negative.';
      return;
    }

    if (
      this.form.probability < 0 ||
      this.form.probability > 100
    ) {
      this.errorMessage =
        'Probability must be between 0 and 100.';
      return;
    }

    const request: OpportunityRequest = {
      ...this.form,
      opportunityName: this.form.opportunityName.trim(),
      estimatedValue: Number(this.form.estimatedValue),
      probability: Number(this.form.probability)
    };

    const operation = this.editingId === null
      ? this.opportunityService.create(request)
      : this.opportunityService.update(this.editingId, request);

    operation.subscribe({

      next: () => {
        this.successMessage = this.editingId === null
          ? 'Opportunity created successfully.'
          : 'Opportunity updated successfully.';

        this.closeForm();
        this.cdr.markForCheck();

        this.loadOpportunities();
      },

      error: err => {
        console.error('Save opportunity error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to save opportunity. Make sure the selected lead is qualified.';

        this.cdr.markForCheck();
      }

    });
  }

  // Delete opportunity.
  deleteOpportunity(opportunity: Opportunity): void {

    if (!window.confirm(
      `Delete "${opportunity.opportunityName}"?`
    )) {
      return;
    }

    this.opportunityService.delete(
      opportunity.opportunityId
    ).subscribe({

      next: () => {
        this.successMessage =
          'Opportunity deleted successfully.';

        this.cdr.markForCheck();
        this.loadOpportunities();
      },

      error: err => {
        console.error('Delete opportunity error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to delete opportunity.';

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
