
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  DashboardService,
  DashboardSummary
} from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  summary: DashboardSummary | null = null;

  loading = true;
  error = '';

  constructor(
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = '';

    this.dashboardService.getSummary().subscribe({

      next: (data) => {
        console.log('Dashboard data received:', data);

        this.summary = data;
        this.loading = false;

        this.cdr.markForCheck();
      },

      error: (err) => {
        console.error('Dashboard API error:', err);

        this.error =
          err?.error?.message ||
          'Unable to load dashboard data.';

        this.loading = false;

        this.cdr.markForCheck();
      }

    });
  }
}
