import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';

import { HttpClientModule } from '@angular/common/http';

// Angular Material Modules
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTabsModule } from '@angular/material/tabs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatDialogModule } from '@angular/material/dialog';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';

// Routing
import { AppRoutingModule } from './app-routing.module';

// Root Component
import { AppComponent } from './app.component';

// App Components
import { DashboardClientComponent } from './dashboard-client/dashboard-client.component';
import { DashboardDriverComponent } from './dashboard-driver/dashboard-driver.component';
import { DashboardManagerComponent } from './dashboard-manager/dashboard-manager.component';
import { HomeComponent } from './home/home.component';
import { RegisterTaxiComponent } from './taxi/register-taxi/register-taxi.component';
import { RegisterDriverComponent } from './driver/register-driver/register-driver.component';
import { MessagesComponent } from './messages/messages.component';
import { RegisterPriceComponent } from './register-price/register-price.component';
import { TripsimulationComponent } from './tripsimulation/tripsimulation.component';
import { RequestTaxiComponent } from './driver/request-taxi/request-taxi.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { RegisterClientComponent } from './client/register-client/register-client.component';
import { RequestRideComponent } from './dashboard-client/request-ride/request-ride.component';
import { ReportComponent } from './report/report.component';
import { DriverDetailsDialogComponent } from './report/driver-details-dialog/driver-details-dialog.component';
import { TaxiDetailsDialogComponent } from './report/taxi-details-dialog/taxi-details-dialog.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

@NgModule({
  declarations: [
    AppComponent,
    DashboardClientComponent,
    DashboardDriverComponent,
    DashboardManagerComponent,
    HomeComponent,
    RegisterTaxiComponent,
    RegisterDriverComponent,
    MessagesComponent,
    RegisterPriceComponent,
    TripsimulationComponent,
    RequestTaxiComponent,
    RegisterClientComponent,
    RequestRideComponent,
    ReportComponent,
    DriverDetailsDialogComponent,
    TaxiDetailsDialogComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    ReactiveFormsModule,
    FormsModule,
    AppRoutingModule,
    HttpClientModule,

    // Angular Material Modules
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatListModule,
    MatSidenavModule,
    MatTabsModule,
    MatToolbarModule,
    MatDialogModule,
    MatAutocompleteModule,
    MatInputModule,
    MatRadioModule,
    MatSelectModule,
    MatNativeDateModule,
    MatDatepickerModule,
    MatInputModule,
    MatFormFieldModule,
    MatTableModule,
    MatExpansionModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
