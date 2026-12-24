
import { Routes } from '@angular/router';

import { LeadDetails } from './pages/lead-details/lead-details';
import { Dashboard } from './pages/dashboard/dashboard';
import { Companies } from './pages/companies/companies';
import { Contacts } from './pages/contacts/contacts';
import { Leads } from './pages/leads/leads';
import { Activities } from './pages/activities/activities';
import { Opportunities } from './pages/opportunities/opportunities';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  { path: 'dashboard', component: Dashboard },
  { path: 'companies', component: Companies },
  { path: 'contacts', component: Contacts },
  { path: 'leads', component: Leads },
  { path: 'leads/:id', component: LeadDetails },
  { path: 'activities', component: Activities },
  { path: 'opportunities', component: Opportunities },

  { path: '**', redirectTo: 'dashboard' }
];
