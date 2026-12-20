
# SalesFlow – Customer Relationship and Sales Lead Management System

## 1. Project Overview

SalesFlow is a Customer Relationship Management (CRM) application developed to manage companies, contacts, sales leads, activities and sales opportunities.

The application provides a centralized platform for managing customer information, tracking potential customers, scheduling follow-ups and monitoring sales pipeline performance.

## 2. Technologies Used

### Frontend
- Angular
- TypeScript
- HTML5
- CSS3
- Bootstrap
- Bootstrap Icons

### Backend
- Java
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- Maven
- Bean Validation

### Database
- MySQL
- InnoDB Storage Engine

### API Testing
- Postman

## 3. System Architecture

The application follows a three-tier architecture.

1. Presentation Layer – Angular frontend.
2. Application Layer – Spring Boot REST API.
3. Data Layer – MySQL relational database.

Frontend communication with the backend takes place through HTTP REST APIs.

## 4. Main Functional Modules

### Company Management
- Create companies.
- View company records.
- Update company details.
- Activate or deactivate companies.
- Search companies.

### Contact Management
- Create contacts associated with companies.
- View contact information.
- Update contact details.
- Delete contacts when there are no dependent leads.
- Search contacts.

### Lead Management
- Create and manage sales leads.
- Associate leads with companies and contacts.
- Assign leads to sales representatives.
- Track lead status and rating.
- Search and filter leads.

### Activity Management
- Schedule calls, meetings, emails and tasks.
- Associate activities with leads.
- Track due dates.
- Mark activities as completed.
- Identify overdue follow-ups.

### Opportunity Management
- Create opportunities from qualified leads.
- Track estimated deal value.
- Manage sales stages.
- Maintain expected closing dates.
- Calculate weighted pipeline value.

### Dashboard
- Display company, contact, lead and opportunity counts.
- Show pending, completed and overdue activities.
- Display lead status distribution.
- Display opportunity pipeline distribution.
- Calculate total and weighted pipeline values.
- Display upcoming follow-ups.

## 5. Database Design

The system contains five main persistent entities:

1. Company
2. Contact
3. Lead
4. Activity
5. Opportunity

### Entity Relationships

- One Company can have multiple Contacts.
- One Company can have multiple Leads.
- One Contact can be associated with multiple Leads, if supported by the application rules.
- One Lead can have multiple Activities.
- One Lead can have multiple Opportunities.

Primary keys and foreign keys maintain relational integrity.

## 6. Project Folder Structure

CRM-Management-System/
│
├── crm-frontend/
│   ├── src/
│   ├── angular.json
│   ├── package.json
│   └── package-lock.json
│
├── crm-backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── pom.xml
│   └── mvnw
│
├── database/
│   └── crm_db.sql
│
└── README.md

## 7. Requirements

- Java JDK 25
- Node.js and npm
- Angular CLI
- MySQL Server
- Visual Studio Code
- Postman (for API testing)

## 8. Database Setup

1. Start MySQL Server.
2. Create a database named crm_db.
3. Import database/crm_db.sql if a database export is provided.
4. Configure the database username and password for the backend.

SQL:

CREATE DATABASE crm_db;

## 9. Backend Setup

Open a terminal:

cd crm-backend

Set the database credentials:

export DB_USERNAME=root
export DB_PASSWORD='YOUR_MYSQL_PASSWORD'

Start Spring Boot:

./mvnw spring-boot:run

Backend URL:

http://localhost:8080

## 10. Frontend Setup

Open another terminal:

cd crm-frontend

Install dependencies:

npm ci

Start Angular:

npx ng serve

Frontend URL:

http://localhost:4200

## 11. REST API Endpoints

### Companies
- GET /api/companies
- GET /api/companies/{id}
- POST /api/companies
- PUT /api/companies/{id}
- DELETE /api/companies/{id}

### Contacts
- GET /api/contacts
- GET /api/contacts/{id}
- GET /api/contacts/by-company/{companyId}
- POST /api/contacts
- PUT /api/contacts/{id}
- DELETE /api/contacts/{id}

### Leads
- GET /api/leads
- GET /api/leads/{id}
- GET /api/leads/by-status/{status}
- GET /api/leads/by-company/{companyId}
- POST /api/leads
- PUT /api/leads/{id}
- DELETE /api/leads/{id}

### Activities
- GET /api/activities
- GET /api/activities/{id}
- GET /api/activities/by-lead/{leadId}
- GET /api/activities/overdue
- POST /api/activities
- PUT /api/activities/{id}
- PATCH /api/activities/{id}/complete
- DELETE /api/activities/{id}

### Opportunities
- GET /api/opportunities
- GET /api/opportunities/{id}
- GET /api/opportunities/by-lead/{leadId}
- GET /api/opportunities/by-stage/{stage}
- POST /api/opportunities
- PUT /api/opportunities/{id}
- DELETE /api/opportunities/{id}

### Dashboard
- GET /api/dashboard/summary
- GET /api/dashboard/leads-by-status
- GET /api/dashboard/pipeline

All endpoints use the base URL:

http://localhost:8080

## 12. Business Rules and Validation

- Company names are required.
- Contacts must be linked to an existing company.
- Leads must reference an existing company.
- A linked contact must belong to the selected company.
- Activities must be linked to an existing lead.
- Opportunities require qualified leads.
- Opportunity values cannot be negative.
- Opportunity probability must be between 0 and 100.
- Records with dependent records cannot be deleted where deletion would violate relationships.

## 13. Testing

Backend APIs were tested using Postman.

The dashboard summary endpoint returned HTTP 200 OK with database-derived results.

The opportunities endpoint returned HTTP 200 OK.

Frontend modules were developed for all five CRM management entities.

## 14. Future Enhancements

- User authentication and role-based access.
- Advanced dashboard charts.
- Email and notification integration.
- Advanced reporting and analytics.
- Exporting reports to PDF and Excel.

## 15. Conclusion

SalesFlow provides an integrated platform for managing customer relationships and sales activities. It combines an Angular frontend, Spring Boot REST backend and MySQL database to support customer management, sales lead tracking, activity scheduling and opportunity pipeline monitoring.
