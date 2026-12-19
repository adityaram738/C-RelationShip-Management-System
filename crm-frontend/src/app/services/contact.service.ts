
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Contact {
  contactId: number;
  firstName: string;
  lastName: string;
  designation: string;
  email: string;
  phone: string;
  company: {
    companyId: number;
    companyName: string;
  };
}

export interface ContactRequest {
  companyId: number;
  firstName: string;
  lastName: string;
  designation: string;
  email: string;
  phone: string;
}

@Injectable({
  providedIn: 'root'
})
export class ContactService {

  private apiUrl = 'http://localhost:8080/api/contacts';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Contact[]> {
    return this.http.get<Contact[]>(this.apiUrl);
  }

  getById(id: number): Observable<Contact> {
    return this.http.get<Contact>(`${this.apiUrl}/${id}`);
  }

  getByCompany(companyId: number): Observable<Contact[]> {
    return this.http.get<Contact[]>(
      `${this.apiUrl}/by-company/${companyId}`
    );
  }

  create(contact: ContactRequest): Observable<Contact> {
    return this.http.post<Contact>(this.apiUrl, contact);
  }

  update(id: number, contact: ContactRequest): Observable<Contact> {
    return this.http.put<Contact>(`${this.apiUrl}/${id}`, contact);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
