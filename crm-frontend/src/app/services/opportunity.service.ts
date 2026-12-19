
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Opportunity {
  opportunityId: number;
  lead: {
    leadId: number;
    company?: {
      companyId: number;
      companyName: string;
    };
    contact?: {
      firstName: string;
      lastName: string;
    } | null;
  };
  opportunityName: string;
  estimatedValue: number;
  expectedCloseDate: string;
  stage: string;
  probability: number;
}

export interface OpportunityRequest {
  leadId: number;
  opportunityName: string;
  estimatedValue: number;
  expectedCloseDate: string;
  stage: string;
  probability: number;
}

@Injectable({
  providedIn: 'root'
})
export class OpportunityService {

  private apiUrl = 'http://localhost:8080/api/opportunities';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Opportunity[]> {
    return this.http.get<Opportunity[]>(this.apiUrl);
  }

  getById(id: number): Observable<Opportunity> {
    return this.http.get<Opportunity>(`${this.apiUrl}/${id}`);
  }

  getByLead(leadId: number): Observable<Opportunity[]> {
    return this.http.get<Opportunity[]>(
      `${this.apiUrl}/by-lead/${leadId}`
    );
  }

  getByStage(stage: string): Observable<Opportunity[]> {
    return this.http.get<Opportunity[]>(
      `${this.apiUrl}/by-stage/${encodeURIComponent(stage)}`
    );
  }

  create(opportunity: OpportunityRequest): Observable<Opportunity> {
    return this.http.post<Opportunity>(this.apiUrl, opportunity);
  }

  update(
    id: number,
    opportunity: OpportunityRequest
  ): Observable<Opportunity> {
    return this.http.put<Opportunity>(
      `${this.apiUrl}/${id}`,
      opportunity
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
