
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import {
  Observable,
  map,
  timeout
} from 'rxjs';

export interface Activity {
  activityId: number;

  lead: {
    leadId: number;

    company?: {
      companyName: string;
    };

    contact?: {
      firstName: string;
      lastName: string;
    } | null;
  };

  type: string;
  activityType?: string;

  subject: string;
  dueDate: string;

  completedDate?: string | null;
  outcome?: string;
  notes?: string;
}

export interface ActivityRequest {
  leadId: number;
  type: string;
  subject: string;
  dueDate: string;
  outcome: string;
  notes: string;
}

@Injectable({
  providedIn: 'root'
})
export class ActivityService {

  private readonly apiUrl =
    'http://localhost:8080/api/activities';

  private readonly requestTimeout = 15000;

  constructor(private http: HttpClient) {}

  // Automatically fail requests that take too long.
  private withTimeout<T>(
    request: Observable<T>
  ): Observable<T> {

    return request.pipe(
      timeout(this.requestTimeout)
    );
  }

  // Convert API activityType to the UI's type property.
  private normalizeActivity(data: Activity): Activity {

    const activityType =
      data.activityType || data.type || '';

    return {
      ...data,
      type: activityType,
      activityType: activityType
    };
  }

  // Convert activity arrays.
  private normalizeActivities(data: Activity[]): Activity[] {

    return Array.isArray(data)
      ? data.map(activity => this.normalizeActivity(activity))
      : [];
  }

  // Convert the UI request to the backend request format.
  private toApiRequest(activity: ActivityRequest) {

    return {
      leadId: activity.leadId,
      activityType: activity.type,
      subject: activity.subject,
      dueDate: activity.dueDate,
      outcome: activity.outcome,
      notes: activity.notes
    };
  }

  // Get all activities.
  getAll(): Observable<Activity[]> {

    return this.withTimeout(
      this.http.get<Activity[]>(this.apiUrl)
    ).pipe(
      map(data => this.normalizeActivities(data))
    );
  }

  // Get activity by ID.
  getById(id: number): Observable<Activity> {

    return this.withTimeout(
      this.http.get<Activity>(`${this.apiUrl}/${id}`)
    ).pipe(
      map(data => this.normalizeActivity(data))
    );
  }

  // Get activities associated with a lead.
  getByLead(leadId: number): Observable<Activity[]> {

    return this.withTimeout(
      this.http.get<Activity[]>(
        `${this.apiUrl}/by-lead/${leadId}`
      )
    ).pipe(
      map(data => this.normalizeActivities(data))
    );
  }

  // Get overdue activities.
  getOverdue(): Observable<Activity[]> {

    return this.withTimeout(
      this.http.get<Activity[]>(
        `${this.apiUrl}/overdue`
      )
    ).pipe(
      map(data => this.normalizeActivities(data))
    );
  }

  // Create activity.
  create(activity: ActivityRequest): Observable<Activity> {

    return this.withTimeout(
      this.http.post<Activity>(
        this.apiUrl,
        this.toApiRequest(activity)
      )
    ).pipe(
      map(data => this.normalizeActivity(data))
    );
  }

  // Update activity.
  update(
    id: number,
    activity: ActivityRequest
  ): Observable<Activity> {

    return this.withTimeout(
      this.http.put<Activity>(
        `${this.apiUrl}/${id}`,
        this.toApiRequest(activity)
      )
    ).pipe(
      map(data => this.normalizeActivity(data))
    );
  }

  // Complete activity.
  complete(
    id: number,
    outcome: string
  ): Observable<Activity> {

    return this.withTimeout(
      this.http.patch<Activity>(
        `${this.apiUrl}/${id}/complete`,
        { outcome }
      )
    ).pipe(
      map(data => this.normalizeActivity(data))
    );
  }

  // Delete activity.
  delete(id: number): Observable<void> {

    return this.withTimeout(
      this.http.delete<void>(
        `${this.apiUrl}/${id}`
      )
    );
  }

}
