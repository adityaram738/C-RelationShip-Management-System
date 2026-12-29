
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';

import { ContactService } from '../../services/contact.service';
import { CompanyService } from '../../services/company.service';
import { downloadCsv } from '../../shared/csv-export';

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

  // Create an empty contact form.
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

  // Search contacts.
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

  // Export only the contacts currently visible after searching.
  exportContacts(): void {
    const rows = this.filteredContacts.map(contact => [
      contact.contactId,
      contact.firstName,
      contact.lastName,
      `${contact.firstName} ${contact.lastName}`.trim(),
      contact.company?.companyName || '',
      contact.company?.companyId ?? '',
      contact.designation,
      contact.email,
      contact.phone
    ]);

    downloadCsv(
      'crm-contacts',
      ['Contact ID', 'First Name', 'Last Name', 'Full Name', 'Company', 'Company ID', 'Designation', 'Email', 'Phone'],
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
  get activeCompanyCount(): number {
    return this.companies.filter(
      company => company.status?.toUpperCase() === 'ACTIVE'
    ).length;
  }

  // Load companies.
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

  // Load contacts.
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

  // Open add form.
  openAddForm(): void {
    if (this.saving) {
      return;
    }

    this.editingId = null;
    this.form = this.emptyForm();

    this.clearMessages();
    this.showForm = true;
  }

  // Open edit form.
  openEditForm(contact: Contact): void {
    if (this.saving) {
      return;
    }

    this.editingId = contact.contactId;

    this.form = {
      companyId: contact.company?.companyId ?? 0,
      firstName: contact.firstName,
      lastName: contact.lastName,
      designation: contact.designation || '',
      email: contact.email,
      phone: (contact.phone || '').replace(/\D/g, '').slice(0, 10)
    };

    this.clearMessages();
    this.showForm = true;
  }

  // Close form.
  closeForm(): void {
    if (this.saving) {
      return;
    }

    this.showForm = false;
    this.editingId = null;
  }

  // Validate and save a contact.
  saveContact(contactForm: NgForm): void {

    // Prevent repeated submissions.
    if (this.saving) {
      return;
    }

    this.clearMessages();

    const phone = (this.form.phone || '').replace(/\D/g, '').slice(0, 10);
    this.form.phone = phone;

    if (phone && phone.length !== 10) {
      this.errorMessage = 'Phone number must contain exactly 10 digits.';
      this.cdr.markForCheck();
      return;
    }

    // Show validation errors for fields already touched
    // and untouched fields when the user submits.
    contactForm.form.markAllAsTouched();

    if (contactForm.invalid) {
      this.errorMessage =
        'Please correct the highlighted fields before saving.';

      this.cdr.markForCheck();
      return;
    }

    if (!this.form.companyId || this.form.companyId <= 0) {
      this.errorMessage = 'Please select a company.';
      this.cdr.markForCheck();
      return;
    }

    if (
      !this.form.firstName.trim() ||
      !this.form.lastName.trim()
    ) {
      this.errorMessage =
        'First name and last name are required.';

      this.cdr.markForCheck();
      return;
    }

    // Normalize the email.
    const email = this.form.email.trim().toLowerCase();

    // Explicit email format validation.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      this.errorMessage =
        'Please enter a valid email address, for example name@example.com.';

      this.cdr.markForCheck();
      return;
    }

    const isCreating = this.editingId === null;

    const request: ContactRequest = {
      ...this.form,
      firstName: this.form.firstName.trim(),
      lastName: this.form.lastName.trim(),
      email: email,
      designation: this.form.designation.trim(),
      phone: phone
    };

    this.saving = true;
    this.cdr.markForCheck();

    const operation = isCreating
      ? this.contactService.create(request)
      : this.contactService.update(this.editingId!, request);

    operation.subscribe({

      next: () => {
        this.saving = false;

        this.successMessage = isCreating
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

  // Delete contact.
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
        this.successMessage =
          'Contact deleted successfully.';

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

  // Clear messages.
  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

}
