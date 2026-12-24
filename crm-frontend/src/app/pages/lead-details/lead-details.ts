
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { LeadService } from '../../services/lead.service';
import type { Lead } from '../../services/lead.service';

@Component({
  selector: 'app-lead-details',
  imports: [CommonModule],
  templateUrl: './lead-details.html',
  styleUrl: './lead-details.css'
})
export class LeadDetails implements OnInit {

  lead: Lead | null = null;
  loading = true;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private leadService: LeadService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage = 'Invalid lead ID.';
      this.loading = false;
      this.cdr.markForCheck();
      return;
    }

    this.leadService.getById(id).subscribe({

      next: data => {
        this.lead = data;
        this.loading = false;

        this.cdr.markForCheck();
      },

      error: err => {
        console.error('Lead details API error:', err);

        this.errorMessage =
          err?.error?.message ||
          'Unable to load lead details.';

        this.loading = false;

        this.cdr.markForCheck();
      }

    });
  }

  goBack(): void {
    this.router.navigate(['/leads']);
  }
}
