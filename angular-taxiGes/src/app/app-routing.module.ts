import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { DashboardManagerComponent } from './dashboard-manager/dashboard-manager.component';
import { DashboardDriverComponent } from './dashboard-driver/dashboard-driver.component';
import { DashboardClientComponent } from './dashboard-client/dashboard-client.component';
import { RegisterDriverComponent } from './driver/register-driver/register-driver.component';
import { RegisterPriceComponent } from './register-price/register-price.component';
import { TripsimulationComponent } from './tripsimulation/tripsimulation.component';
import { ReportComponent } from './report/report.component';

const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'manager', component: DashboardManagerComponent },
  { path: 'manager/report', component: ReportComponent },
  { path: 'driver/:id', component: DashboardDriverComponent },
  { path: 'client/:id', component: DashboardClientComponent },
  { path: 'register-driver', component: RegisterDriverComponent },
  { path: 'register-price', component: RegisterPriceComponent },
  { path: 'tripsimulation', component: TripsimulationComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
