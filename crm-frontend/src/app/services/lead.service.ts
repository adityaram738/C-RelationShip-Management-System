
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Lead {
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

  private apiUrl = 'http://localhost:8080/api/leads';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Lead[]> {
    return this.http.get<Lead[]>(this.apiUrl);
  }

  getById(id: number): Observable<Lead> {
    return this.http.get<Lead>(`${this.apiUrl}/${id}`);
  }

  getByStatus(status: string): Observable<Lead[]> {
    return this.http.get<Lead[]>(
      `${this.apiUrl}/by-status/${encodeURIComponent(status)}`
    );
  }

  getByCompany(companyId: number): Observable<Lead[]> {
    return this.http.get<Lead[]>(
      `${this.apiUrl}/by-company/${companyId}`
    );
  }

  create(lead: LeadRequest): Observable<Lead> {
    return this.http.post<Lead>(this.apiUrl, lead);
  }

  update(id: number, lead: LeadRequest): Observable<Lead> {
    return this.http.put<Lead>(`${this.apiUrl}/${id}`, lead);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
