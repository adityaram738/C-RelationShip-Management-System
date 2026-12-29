
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { LeadService } from '../../services/lead.service';
import { CompanyService } from '../../services/company.service';
import { ContactService } from '../../services/contact.service';
import { downloadCsv } from '../../shared/csv-export';

import type {
  Lead,
  LeadRequest
} from '../../services/lead.service';

import type {
  Company
} from '../../services/company.service';

import type {
  Contact
} from '../../services/contact.service';

@Component({
  selector: 'app-leads',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './leads.html',
  styleUrl: './leads.css'
})
export class Leads implements OnInit {

  leads: Lead[] = [];
  companies: Company[] = [];
  contacts: Contact[] = [];

  searchText = '';
  statusFilter = 'ALL';

  loading = false;
  saving = false;

  showForm = false;
  editingId: number | null = null;

  errorMessage = '';
  successMessage = '';

  statuses = [
    'NEW',
    'CONTACTED',
    'QUALIFIED',
    'UNQUALIFIED',
    'CONVERTED'
  ];

  ratings = ['HOT', 'WARM', 'COLD'];

  form: LeadRequest = this.emptyForm();

  constructor(
    private leadService: LeadService,
    private companyService: CompanyService,
    private contactService: ContactService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLeads();
    this.loadCompanies();
    this.loadContacts();
  }

  // Return today's date in local date format.
  private today(): string {
    const date = new Date();

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 10);
  }

  // Empty lead form.
  emptyForm(): LeadRequest {
    return {
      companyId: 0,
      contactId: null,
      source: '',
      assignedTo: '',
      createdDate: this.today(),
      status: 'NEW',
      rating: 'WARM',
      notes: ''
    };
  }

  // Search and status filtering.
  get filteredLeads(): Lead[] {
    const query = this.searchText.trim().toLowerCase();

    return this.leads.filter(lead => {

      const contactName = lead.contact
        ? `${lead.contact.firstName} ${lead.contact.lastName}`.toLowerCase()
        : '';

      const companyName =
        lead.company?.companyName?.toLowerCase() || '';

      const matchesSearch = [
        contactName,
        companyName,
        lead.source,
        lead.assignedTo,
        lead.status,
        lead.rating
      ].some(value =>
        value?.toLowerCase().includes(query)
      );

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        lead.status?.toUpperCase() === this.statusFilter;

      return matchesSearch && matchesStatus;
    });
  }

  // Export only the leads currently visible after search and status filtering.
  exportLeads(): void {
    const rows = this.filteredLeads.map(lead => [
      lead.leadId,
      lead.contact ? `${lead.contact.firstName} ${lead.contact.lastName}`.trim() : '',
      lead.contact?.email || '',
      lead.company?.companyName || '',
      lead.company?.companyId ?? '',
      lead.source || lead.leadSource || '',
      lead.assignedTo,
      lead.createdDate,
      lead.status,
      lead.rating,
      lead.notes
    ]);

    downloadCsv(
      'crm-leads',
      ['Lead ID', 'Contact Name', 'Contact Email', 'Company', 'Company ID', 'Source', 'Assigned To', 'Created Date', 'Status', 'Rating', 'Notes'],
      rows
    );
  }

  // Total new leads.
  get newLeadsCount(): number {
    return this.leads.filter(
      lead => lead.status?.toUpperCase() === 'NEW'
    ).length;
  }

  // Total qualified leads.
  get qualifiedLeadsCount(): number {
    return this.leads.filter(
      lead => lead.status?.toUpperCase() === 'QUALIFIED'
    ).length;
  }

  // Total converted leads.
  get convertedLeadsCount(): number {
    return this.leads.filter(
      lead => lead.status?.toUpperCase() === 'CONVERTED'
    ).length;
  }

  // Contacts belonging to the selected company.
  get availableContacts(): Contact[] {
    return this.contacts.filter(
      contact =>
        contact.company?.companyId === this.form.companyId
    );
  }

  // Load leads.
  loadLeads(): void {

    this.loading = true;
    this.errorMessage = '';

    this.cdr.markForCheck();

    this.leadService.getAll().subscribe({

      next: data => {

        this.leads = Array.isArray(data) ? data : [];

        this.loading = false;

        console.log('Leads loaded successfully:', this.leads);

        this.cdr.markForCheck();
      },

      error: err => {

        console.error('Lead API error:', err);

        this.loading = false;

        if (err?.name === 'TimeoutError') {
          this.errorMessage =
            'The Leads API took too long to respond. Check whether Spring Boot is running.';
        } else {
          this.errorMessage =
            err?.error?.message ||
            'Unable to load leads. Check the backend connection.';
        }

        this.cdr.markForCheck();
      }

    });
  }

  // Load companies for dropdown.
  loadCompanies(): void {

    this.companyService.getAll().subscribe({

      next: data => {
        this.companies = Array.isArray(data) ? data : [];
        this.cdr.markForCheck();
      },

      error: err => {

        console.error('Company API error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to load companies.';

        this.cdr.markForCheck();
      }

    });
  }

  // Load contacts for dropdown.
  loadContacts(): void {

    this.contactService.getAll().subscribe({

      next: data => {
        this.contacts = Array.isArray(data) ? data : [];
        this.cdr.markForCheck();
      },

      error: err => {

        console.error('Contact API error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to load contacts.';

        this.cdr.markForCheck();
      }

    });
  }

  // Reset contact when company changes.
  onCompanyChange(): void {
    this.form.contactId = null;
    this.cdr.markForCheck();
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
  openEditForm(lead: Lead): void {

    if (this.saving) {
      return;
    }

    this.editingId = lead.leadId;

    this.form = {
      companyId: lead.company.companyId,
      contactId: lead.contact?.contactId ?? null,
      source: lead.source || '',
      assignedTo: lead.assignedTo || '',
      createdDate: lead.createdDate,
      status: lead.status || 'NEW',
      rating: lead.rating || 'WARM',
      notes: lead.notes || ''
    };

    this.clearMessages();

    this.showForm = true;
    this.cdr.markForCheck();
  }

  // Close the form.
  closeForm(): void {

    if (this.saving) {
      return;
    }

    this.showForm = false;
    this.editingId = null;

    this.cdr.markForCheck();
  }

  // Create or update a lead.
  saveLead(): void {

    // Prevent duplicate submissions.
    if (this.saving) {
      return;
    }

    this.clearMessages();

    if (!this.form.companyId || this.form.companyId <= 0) {
      this.errorMessage = 'Please select a company.';
      this.cdr.markForCheck();
      return;
    }

    if (!this.form.source.trim()) {
      this.errorMessage = 'Lead source is required.';
      this.cdr.markForCheck();
      return;
    }

    if (!this.form.assignedTo.trim()) {
      this.errorMessage = 'Please enter the assigned sales representative.';
      this.cdr.markForCheck();
      return;
    }

    const request: LeadRequest = {
      ...this.form,
      contactId: this.form.contactId || null,
      source: this.form.source.trim(),
      assignedTo: this.form.assignedTo.trim(),
      notes: this.form.notes.trim()
    };

    const isCreating = this.editingId === null;

    const operation = isCreating
      ? this.leadService.create(request)
      : this.leadService.update(this.editingId!, request);

    this.saving = true;
    this.cdr.markForCheck();

    operation.subscribe({

      next: () => {

        this.saving = false;

        this.successMessage = isCreating
          ? 'Lead created successfully.'
          : 'Lead updated successfully.';

        this.showForm = false;
        this.editingId = null;

        this.cdr.markForCheck();

        this.loadLeads();
      },

      error: err => {

        console.error('Save lead error:', err);

        this.saving = false;

        this.errorMessage =
          err?.error?.message ||
          'Unable to save lead. Check the entered details.';

        this.cdr.markForCheck();
      }

    });
  }

  // Delete a lead.
  deleteLead(lead: Lead): void {

    if (this.saving) {
      return;
    }

    const confirmed = window.confirm(
      `Delete this lead (ID: ${lead.leadId})?`
    );

    if (!confirmed) {
      return;
    }

    this.clearMessages();

    this.saving = true;
    this.cdr.markForCheck();

    this.leadService.delete(lead.leadId).subscribe({

      next: () => {

        this.saving = false;

        this.successMessage = 'Lead deleted successfully.';

        this.cdr.markForCheck();

        this.loadLeads();
      },

      error: err => {

        console.error('Delete lead error:', err);

        this.saving = false;

        this.errorMessage =
          err?.error?.message ||
          'Cannot delete this lead while it has linked activities or opportunities.';

        this.cdr.markForCheck();
      }

    });
  }

  // Get contact display name.
  getContactName(lead: Lead): string {

    if (!lead.contact) {
      return 'No contact linked';
    }

    return `${lead.contact.firstName} ${lead.contact.lastName}`;
  }

  // Clear success and error messages.
  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

}
