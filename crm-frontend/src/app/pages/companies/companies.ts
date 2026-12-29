
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CompanyService } from '../../services/company.service';
import { downloadCsv } from '../../shared/csv-export';

import type {
  Company,
  CompanyRequest
} from '../../services/company.service';

@Component({
  selector: 'app-companies',
  imports: [CommonModule, FormsModule],
  templateUrl: './companies.html',
  styleUrl: './companies.css'
})
export class Companies implements OnInit {

  companies: Company[] = [];

  searchText = '';

  loading = false;
  saving = false;

  showForm = false;
  editingId: number | null = null;

  errorMessage = '';
  successMessage = '';

  form: CompanyRequest = this.emptyForm();

  constructor(
    private companyService: CompanyService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCompanies();
  }

  // Initial empty form.
  emptyForm(): CompanyRequest {
    return {
      companyName: '',
      industry: '',
      website: '',
      city: '',
      phone: '',
      status: 'ACTIVE'
    };
  }

  // Search companies.
  get filteredCompanies(): Company[] {
    const query = this.searchText.trim().toLowerCase();

    return this.companies.filter(company => {

      return [
        company.companyName,
        company.industry,
        company.city,
        company.phone
      ].some(value =>
        value?.toLowerCase().includes(query)
      );

    });
  }

  // Export only the companies currently visible after searching.
  exportCompanies(): void {
    const rows = this.filteredCompanies.map(company => [
      company.companyId,
      company.companyName,
      company.industry,
      company.website,
      company.city,
      company.phone,
      company.status
    ]);

    downloadCsv(
      'crm-companies',
      ['Company ID', 'Company Name', 'Industry', 'Website', 'City', 'Phone', 'Status'],
      rows
    );
  }

  // Keep phone input to a maximum of 10 numeric digits.
  sanitizePhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digitsOnly = input.value.replace(/\D/g, '').slice(0, 10);

    input.value = digitsOnly;
    this.form.phone = digitsOnly;
  }

  // Count active companies.
  get activeCompaniesCount(): number {
    return this.companies.filter(
      company => company.status?.toUpperCase() === 'ACTIVE'
    ).length;
  }

  // Count inactive companies.
  get inactiveCompaniesCount(): number {
    return this.companies.filter(
      company => company.status?.toUpperCase() !== 'ACTIVE'
    ).length;
  }

  // Load all companies from the backend.
  loadCompanies(): void {

    this.loading = true;
    this.errorMessage = '';

    this.cdr.markForCheck();

    this.companyService.getAll().subscribe({

      next: data => {

        this.companies = data;
        this.loading = false;

        console.log('Companies loaded:', data);

        this.cdr.markForCheck();
      },

      error: err => {

        console.error('Company loading error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to load companies. Check the backend.';

        this.loading = false;

        this.cdr.markForCheck();
      }

    });
  }

  // Open the add company form.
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

  // Open the edit company form.
  openEditForm(company: Company): void {

    if (this.saving) {
      return;
    }

    this.editingId = company.companyId;

    this.form = {
      companyName: company.companyName,
      industry: company.industry || '',
      website: company.website || '',
      city: company.city || '',
      phone: (company.phone || '').replace(/\D/g, '').slice(0, 10),
      status: company.status || 'ACTIVE'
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

  // Create or update a company.
  saveCompany(): void {

    // Prevent duplicate submissions.
    if (this.saving) {
      return;
    }

    this.clearMessages();

    if (!this.form.companyName.trim()) {
      this.errorMessage = 'Company name is required.';
      this.cdr.markForCheck();
      return;
    }

    const phone = (this.form.phone || '').replace(/\D/g, '').slice(0, 10);
    this.form.phone = phone;

    if (phone && phone.length !== 10) {
      this.errorMessage = 'Phone number must contain exactly 10 digits.';
      this.cdr.markForCheck();
      return;
    }

    const isCreating = this.editingId === null;

    const request: CompanyRequest = {
      ...this.form,
      companyName: this.form.companyName.trim(),
      industry: this.form.industry?.trim() || '',
      website: this.form.website?.trim() || '',
      city: this.form.city?.trim() || '',
      phone: phone
    };

    // Disable repeated submissions.
    this.saving = true;

    this.cdr.markForCheck();

    const operation = isCreating
      ? this.companyService.create(request)
      : this.companyService.update(this.editingId!, request);

    operation.subscribe({

      next: () => {

        this.saving = false;

        this.successMessage = isCreating
          ? 'Company created successfully.'
          : 'Company updated successfully.';

        this.showForm = false;
        this.editingId = null;

        this.cdr.markForCheck();

        // Refresh the company directory.
        this.loadCompanies();
      },

      error: err => {

        console.error('Save company error:', err);

        this.saving = false;

        this.errorMessage =
          err?.error?.message ||
          'Unable to save company. Check the entered details.';

        this.cdr.markForCheck();
      }

    });
  }

  // Activate or deactivate a company.
  toggleStatus(company: Company): void {

    if (this.saving) {
      return;
    }

    const newStatus =
      company.status?.toUpperCase() === 'ACTIVE'
        ? 'INACTIVE'
        : 'ACTIVE';

    const updatedCompany: CompanyRequest = {
      companyName: company.companyName,
      industry: company.industry || '',
      website: company.website || '',
      city: company.city || '',
      phone: company.phone || '',
      status: newStatus
    };

    this.clearMessages();

    this.saving = true;
    this.cdr.markForCheck();

    this.companyService.update(
      company.companyId,
      updatedCompany
    ).subscribe({

      next: () => {

        this.saving = false;

        this.successMessage =
          `Company ${newStatus.toLowerCase()} successfully.`;

        this.cdr.markForCheck();

        this.loadCompanies();
      },

      error: err => {

        console.error('Company status update error:', err);

        this.saving = false;

        this.errorMessage =
          err?.error?.message ||
          'Unable to update company status.';

        this.cdr.markForCheck();
      }

    });
  }

  // Delete a company.
  deleteCompany(company: Company): void {

    if (this.saving) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${company.companyName}?`
    );

    if (!confirmed) {
      return;
    }

    this.clearMessages();

    this.saving = true;
    this.cdr.markForCheck();

    this.companyService.delete(
      company.companyId
    ).subscribe({

      next: () => {

        this.saving = false;

        this.successMessage =
          'Company deleted successfully.';

        this.cdr.markForCheck();

        this.loadCompanies();
      },

      error: err => {

        console.error('Delete company error:', err);

        this.saving = false;

        this.errorMessage =
          err?.error?.message ||
          'Cannot delete company because it may have associated contacts or leads.';

        this.cdr.markForCheck();
      }

    });
  }

  // Clear alert messages.
  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

}
