
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { LeadService } from '../../services/lead.service';
import { CompanyService } from '../../services/company.service';
import { ContactService } from '../../services/contact.service';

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
  imports: [CommonModule, FormsModule],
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
    private contactService: ContactService
  ) {}

  ngOnInit(): void {
    this.loadLeads();
    this.loadCompanies();
    this.loadContacts();
  }

  private today(): string {
    const date = new Date();
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 10);
  }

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
      ].some(value => value?.toLowerCase().includes(query));

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        lead.status?.toUpperCase() === this.statusFilter;

      return matchesSearch && matchesStatus;
    });
  }

  get newLeadsCount(): number {
    return this.leads.filter(
      lead => lead.status?.toUpperCase() === 'NEW'
    ).length;
  }

  get qualifiedLeadsCount(): number {
    return this.leads.filter(
      lead => lead.status?.toUpperCase() === 'QUALIFIED'
    ).length;
  }

  get convertedLeadsCount(): number {
    return this.leads.filter(
      lead => lead.status?.toUpperCase() === 'CONVERTED'
    ).length;
  }

  get availableContacts(): Contact[] {
    return this.contacts.filter(
      contact => contact.company?.companyId === this.form.companyId
    );
  }

  loadLeads(): void {
    this.loading = true;
    this.leadService.getAll().subscribe({
      next: data => {
        this.leads = data;
        this.loading = false;
      },
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Unable to load leads. Check the backend.';
        this.loading = false;
      }
    });
  }

  loadCompanies(): void {
    this.companyService.getAll().subscribe({
      next: data => this.companies = data,
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Unable to load companies.';
      }
    });
  }

  loadContacts(): void {
    this.contactService.getAll().subscribe({
      next: data => this.contacts = data,
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Unable to load contacts.';
      }
    });
  }

  onCompanyChange(): void {
    this.form.contactId = null;
  }

  openAddForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.showForm = true;
    this.clearMessages();
  }

  openEditForm(lead: Lead): void {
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

    this.showForm = true;
    this.clearMessages();
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  saveLead(): void {
    this.clearMessages();

    if (!this.form.companyId || this.form.companyId <= 0) {
      this.errorMessage = 'Please select a company.';
      return;
    }

    const request: LeadRequest = {
      ...this.form,
      contactId: this.form.contactId || null,
      source: this.form.source.trim(),
      assignedTo: this.form.assignedTo.trim(),
      notes: this.form.notes.trim()
    };

    const operation = this.editingId === null
      ? this.leadService.create(request)
      : this.leadService.update(this.editingId, request);

    operation.subscribe({
      next: () => {
        this.successMessage = this.editingId === null
          ? 'Lead created successfully.'
          : 'Lead updated successfully.';

        this.closeForm();
        this.loadLeads();
      },
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Unable to save lead. Check the entered details.';
      }
    });
  }

  deleteLead(lead: Lead): void {
    if (!window.confirm(
      `Delete this lead (ID: ${lead.leadId})?`
    )) {
      return;
    }

    this.leadService.delete(lead.leadId).subscribe({
      next: () => {
        this.successMessage = 'Lead deleted successfully.';
        this.loadLeads();
      },
      error: err => {
        this.errorMessage = err?.error?.message ||
          'Cannot delete this lead while it has linked activities or opportunities.';
      }
    });
  }

  getContactName(lead: Lead): string {
    if (!lead.contact) {
      return 'No contact linked';
    }

    return `${lead.contact.firstName} ${lead.contact.lastName}`;
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
