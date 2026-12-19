
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ActivityItem {
  activityId: number;
  leadId: number;
  activityType: string;
  subject: string;
  dueDate: string;
}

export interface DashboardSummary {
  totalCompanies: number;
  totalContacts: number;
  totalLeads: number;
  leadsByStatus: Record<string, number>;

  totalActivities: number;
  pendingActivities: number;
  completedActivities: number;
  overdueActivities: number;

  totalOpportunities: number;
  opportunitiesByStage: Record<string, number>;

  totalPipelineValue: number;
  weightedPipelineValue: number;

  upcomingActivities: ActivityItem[];
  overdueActivityItems: ActivityItem[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private readonly apiUrl =
    'http://localhost:8080/api/dashboard';

  constructor(private http: HttpClient) {}

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(
      `${this.apiUrl}/summary`
    );
  }
}
