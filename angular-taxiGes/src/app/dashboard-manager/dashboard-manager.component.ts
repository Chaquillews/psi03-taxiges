import { Component, OnInit, inject } from '@angular/core';

import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

import { TaxiService } from '../taxi/taxi.service';
import { DriverService } from '../driver/driver.service';

import { Taxi } from '../taxi/taxi';
import { Driver } from '../driver/driver';
import { Router } from '@angular/router';

import { RegisterTaxiComponent } from '../taxi/register-taxi/register-taxi.component';
import { RegisterDriverComponent } from '../driver/register-driver/register-driver.component';

@Component({
  selector: 'app-dashboard-manager',
  standalone: false,
  templateUrl: './dashboard-manager.component.html',
  styleUrls: ['./dashboard-manager.component.css']
})
export class DashboardManagerComponent implements OnInit {
  readonly dialog = inject(MatDialog);

  taxis: Taxi[] = [];
  drivers: Driver[] = [];

  taxiTableColumns: string[] = ['plate', 'year', 'brand', 'model', 'comfort', 'actions'];
  driverTableColumns: string[] = ['name', 'nif', 'license', 'actions'];

  constructor(
    private router: Router,
    private taxiService: TaxiService,
    private driverService: DriverService) { };

  ngOnInit(): void {
    this.getTaxis();
    this.getDrivers();
  }

  getTaxis(): void {
    this.taxiService.getTaxis().subscribe(taxis => {
      this.taxis = taxis.sort((a, b) => {
        const dateA = new Date(a.updatedAt ?? 0).getTime();
        const dateB = new Date(b.updatedAt ?? 0).getTime();
        return dateB - dateA;
      });
    });
  }

  getDrivers(): void {
    this.driverService.getDrivers().subscribe(drivers => {
      this.drivers = drivers.sort((a, b) => {
        const dateA = new Date(a.updatedAt ?? 0).getTime();
        const dateB = new Date(b.updatedAt ?? 0).getTime();
        return dateB - dateA;
      });
    });
  }

  registerTaxi(): void {
    const dialogRef = this.dialog.open(RegisterTaxiComponent, { data: { mode: 'create' } });
    dialogRef.afterClosed().subscribe(result => { if (result) { this.getTaxis(); } });
  }

  editTaxi(taxi: Taxi): void {
    const dialogRef = this.dialog.open(RegisterTaxiComponent, { data: { mode: 'edit', taxi } });
    dialogRef.afterClosed().subscribe(result => { if (result) this.getTaxis(); });
  }

  deleteTaxi(taxi: Taxi): void {
    this.taxiService.deleteTaxi(taxi).subscribe(_ => this.getTaxis());
  }

  registerDriver(): void {
    const dialogRef = this.dialog.open(RegisterDriverComponent, { data: { mode: 'create' } });
    dialogRef.afterClosed().subscribe(result => { if (result) { this.getDrivers(); } });
  }

  editDriver(driver: Driver): void {
    const dialogRef = this.dialog.open(RegisterDriverComponent, { data: { mode: 'edit', driver } });
    dialogRef.afterClosed().subscribe(result => { if (result) this.getDrivers(); });
  }

  deleteDriver(driver: Driver): void {
    this.driverService.deleteDriver(driver).subscribe(_ => this.getDrivers());
  }

  goToRegisterPrice(): void {
    this.router.navigate(['/register-price']);
  }

  goToReport(): void {
    this.router.navigate(['/manager/report']);
  }

  // TODO: Replace navigation with a dialog in the future
  goToRegisterDriver(): void {
    this.router.navigate(['/register-driver']);
  }



}
