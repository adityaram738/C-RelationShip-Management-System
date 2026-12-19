
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ContactService } from '../../services/contact.service';
import { CompanyService } from '../../services/company.service';

import type {
  Contact,
  ContactRequest
} from '../../services/contact.service';

import type {
  Company
} from '../../services/company.service';

@Component({
  selector: 'app-contacts',
  imports: [CommonModule, FormsModule],
  templateUrl: './contacts.html',
  styleUrl: './contacts.css'
})
export class Contacts implements OnInit {

  contacts: Contact[] = [];
  companies: Company[] = [];

  searchText = '';

  loading = false;
  saving = false;

  showForm = false;
  editingId: number | null = null;

  errorMessage = '';
  successMessage = '';

  form: ContactRequest = this.emptyForm();

  constructor(
    private contactService: ContactService,
    private companyService: CompanyService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCompanies();
    this.loadContacts();
  }

  emptyForm(): ContactRequest {
    return {
      companyId: 0,
      firstName: '',
      lastName: '',
      designation: '',
      email: '',
      phone: ''
    };
  }

  get filteredContacts(): Contact[] {
    const query = this.searchText.trim().toLowerCase();

    return this.contacts.filter(contact => {
      const fullName =
        `${contact.firstName} ${contact.lastName}`.toLowerCase();

      return (
        fullName.includes(query) ||
        contact.email?.toLowerCase().includes(query) ||
        contact.designation?.toLowerCase().includes(query) ||
        contact.company?.companyName?.toLowerCase().includes(query)
      );
    });
  }

  get activeCompanyCount(): number {
    return this.companies.filter(
      company => company.status === 'ACTIVE'
    ).length;
  }

  loadCompanies(): void {
    this.companyService.getAll().subscribe({

      next: data => {
        this.companies = data;
        this.cdr.markForCheck();
      },

      error: err => {
        console.error('Company loading error:', err);

        this.errorMessage =
          err?.error?.message || 'Unable to load companies.';

        this.cdr.markForCheck();
      }

    });
  }

  loadContacts(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.contactService.getAll().subscribe({

      next: data => {
        this.contacts = data;
        this.loading = false;
        this.cdr.markForCheck();
      },

      error: err => {
        console.error('Contact loading error:', err);

        this.errorMessage =
          err?.error?.message || 'Unable to load contacts.';

        this.loading = false;
        this.cdr.markForCheck();
      }

    });
  }

  openAddForm(): void {
    this.editingId = null;
    this.form = this.emptyForm();

    this.clearMessages();
    this.showForm = true;
  }

  openEditForm(contact: Contact): void {
    this.editingId = contact.contactId;

    this.form = {
      companyId: contact.company.companyId,
      firstName: contact.firstName,
      lastName: contact.lastName,
      designation: contact.designation || '',
      email: contact.email,
      phone: contact.phone || ''
    };

    this.clearMessages();
    this.showForm = true;
  }

  closeForm(): void {
    if (this.saving) {
      return;
    }

    this.showForm = false;
    this.editingId = null;
  }

  saveContact(): void {

    // Prevent multiple submissions.
    if (this.saving) {
      return;
    }

    this.clearMessages();

    if (!this.form.companyId || this.form.companyId <= 0) {
      this.errorMessage = 'Please select a company.';
      return;
    }

    if (!this.form.firstName.trim() ||
        !this.form.lastName.trim()) {
      this.errorMessage = 'First and last names are required.';
      return;
    }

    if (!this.form.email.trim()) {
      this.errorMessage = 'Email is required.';
      return;
    }

    const request: ContactRequest = {
      ...this.form,
      firstName: this.form.firstName.trim(),
      lastName: this.form.lastName.trim(),
      email: this.form.email.trim().toLowerCase(),
      designation: this.form.designation.trim(),
      phone: this.form.phone.trim()
    };

    this.saving = true;
    this.cdr.markForCheck();

    const operation = this.editingId === null
      ? this.contactService.create(request)
      : this.contactService.update(this.editingId, request);

    operation.subscribe({

      next: () => {
        this.saving = false;

        this.successMessage = this.editingId === null
          ? 'Contact created successfully.'
          : 'Contact updated successfully.';

        this.showForm = false;
        this.editingId = null;

        this.cdr.markForCheck();

        this.loadContacts();
      },

      error: err => {
        console.error('Save contact error:', err);

        this.saving = false;

        this.errorMessage =
          err?.error?.message ||
          'Unable to save contact. Check the entered details.';

        this.cdr.markForCheck();
      }

    });
  }

  deleteContact(contact: Contact): void {

    if (!window.confirm(
      `Delete ${contact.firstName} ${contact.lastName}?`
    )) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.contactService.delete(contact.contactId).subscribe({

      next: () => {
        this.successMessage = 'Contact deleted successfully.';
        this.cdr.markForCheck();

        this.loadContacts();
      },

      error: err => {
        console.error('Delete contact error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to delete contact. It may be linked to a lead.';

        this.cdr.markForCheck();
      }

    });
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

}
