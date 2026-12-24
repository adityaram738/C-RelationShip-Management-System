
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';

export interface Lead {

  leadSource?: string | null;
  
  leadId: number;

  company: {
    companyId: number;
    companyName: string;
  };

  contact?: {
    contactId: number;
    firstName: string;
    lastName: string;
    email?: string;
  } | null;

  source: string;
  assignedTo: string;
  createdDate: string;
  status: string;
  rating: string;
  notes: string;
}

export interface LeadRequest {
  companyId: number;
  contactId: number | null;
  source: string;
  assignedTo: string;
  createdDate: string;
  status: string;
  rating: string;
  notes: string;
}

@Injectable({
  providedIn: 'root'
})
export class LeadService {

  private readonly apiUrl =
    'http://localhost:8080/api/leads';

  private readonly requestTimeout = 15000;

  constructor(private http: HttpClient) {}

  // Apply a timeout to API requests.
  private withTimeout<T>(request: Observable<T>): Observable<T> {
    return request.pipe(
      timeout(this.requestTimeout)
    );
  }

  // Get all leads.
  getAll(): Observable<Lead[]> {
    return this.withTimeout(
      this.http.get<Lead[]>(this.apiUrl)
    );
  }

  // Get one lead by ID.
  getById(id: number): Observable<Lead> {
    return this.withTimeout(
      this.http.get<Lead>(`${this.apiUrl}/${id}`)
    );
  }

  // Get leads by status.
  getByStatus(status: string): Observable<Lead[]> {
    return this.withTimeout(
      this.http.get<Lead[]>(
        `${this.apiUrl}/by-status/${encodeURIComponent(status)}`
      )
    );
  }

  // Get leads belonging to a company.
  getByCompany(companyId: number): Observable<Lead[]> {
    return this.withTimeout(
      this.http.get<Lead[]>(
        `${this.apiUrl}/by-company/${companyId}`
      )
    );
  }

  // Create lead.
  create(lead: LeadRequest): Observable<Lead> {
    return this.withTimeout(
      this.http.post<Lead>(this.apiUrl, lead)
    );
  }

  // Update lead.
  update(id: number, lead: LeadRequest): Observable<Lead> {
    return this.withTimeout(
      this.http.put<Lead>(`${this.apiUrl}/${id}`, lead)
    );
  }

  // Delete lead.
  delete(id: number): Observable<void> {
    return this.withTimeout(
      this.http.delete<void>(`${this.apiUrl}/${id}`)
    );
  }

}
