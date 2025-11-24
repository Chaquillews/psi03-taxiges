import { Component, OnInit } from '@angular/core';
import { ReportService } from './report.service';
import { DriverSummary, ReportDriver, TaxiSummary, TripDetail } from './report';
import { MatDialog } from '@angular/material/dialog';
import { DriverDetailsDialogComponent } from './driver-details-dialog/driver-details-dialog.component';
import { TaxiDetailsDialogComponent } from './taxi-details-dialog/taxi-details-dialog.component';

@Component({
  selector: 'app-report',
  standalone: false,
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.css']
})
export class ReportComponent implements OnInit {
  startDateOnly!: Date;
  endDateOnly!: Date;
  startTime: string = '00:00';
  endTime: string = '23:59';

  driverSummaries: DriverSummary[] = [];
  taxiSummaries: TaxiSummary[] = [];
  tripsByDriver: { [driverId: string]: TripDetail[] } = {};
  tripsByTaxi: { [taxiId: string]: TripDetail[] } = {};

  expandedDriverId: string | null = null;
  expandedTaxiId: string | null = null;

  driverColumns: string[] = ['name', 'hours', 'distance', 'expand'];

  taxiColumns: string[] = ['licensePlate', 'hours', 'distance'];

  reportGenerated = false;

  constructor(
    private reportService: ReportService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    const today = new Date();
    this.startDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    this.endDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    this.fetchReport();
  }

  openDriverDetails(driver: any) {
    this.dialog.open(DriverDetailsDialogComponent, {
      width: '400px',
      data: { driver }
    });
  }

  openTaxiDetails(taxi: any) {
    this.dialog.open(TaxiDetailsDialogComponent, {
      width: '400px',
      data: { taxi }
    });
  }

  combineDateAndTime(date: Date, time: string): Date {
    const [hours, minutes] = time.split(':').map(Number);
    const combined = new Date(date);
    combined.setHours(hours, minutes, 0, 0);
    return combined;
  }

  onDateOrTimeChange(): void {
    this.fetchReport();
    this.reportGenerated = true;
  }

  fetchReport(): void {
    const from = this.combineDateAndTime(this.startDateOnly, this.startTime);
    const to = this.combineDateAndTime(this.endDateOnly, this.endTime);

    this.driverSummaries = [];
    this.taxiSummaries = [];

    this.reportService.getDriverSummary(from, to).subscribe(data => {
      console.log("Driver summary raw:", data);
      this.driverSummaries = data;
    });

    this.reportService.getTaxiSummary(from, to).subscribe(data => {
      console.log("Taxi summary raw:", data);
      this.taxiSummaries = data;
    });
  }

  toggleDriver(driver: ReportDriver): void {

    console.log("DriverID: ", driver._id);

    this.expandedDriverId = this.expandedDriverId === driver._id ? null : driver._id;

    if (this.expandedDriverId === driver._id && !this.tripsByDriver[driver._id]) {
      const from = this.combineDateAndTime(this.startDateOnly, this.startTime);
      const to = this.combineDateAndTime(this.endDateOnly, this.endTime);
      this.reportService.getTripsByDriver(driver._id, from, to).subscribe(data => {
        this.tripsByDriver[driver._id] = data;
      });
    }
  }



  toggleTaxi(taxiId: string): void {

    if (this.expandedTaxiId === taxiId) {
      this.expandedTaxiId = null;
      return;
    }
    this.expandedTaxiId = taxiId;
    if (!this.tripsByTaxi[taxiId]) {
      const from = this.combineDateAndTime(this.startDateOnly, this.startTime);
      const to = this.combineDateAndTime(this.endDateOnly, this.endTime);
      this.reportService.getTripsByTaxi(taxiId, from, to).subscribe(data => {
        this.tripsByTaxi[taxiId] = data;
      });
    }
  }

  getTotalDriverHours(): number {
    return this.driverSummaries.reduce((total, d) => total + d.totalHours, 0);
  }

  getTotalDriverDistance(): number {
    return this.driverSummaries.reduce((total, d) => total + d.totalDistance, 0);
  }

  getTotalDriverTrips(): number {
    return this.driverSummaries.reduce((count, d) => {
      const trips = this.tripsByDriver[d.driver._id] || [];
      return count + trips.length;
    }, 0);
  }

  getTotalTaxiHours(): string {
    const total = this.taxiSummaries.reduce((sum, t) => sum + t.totalHours, 0);
    return total.toFixed(1);
  }

  getTotalTaxiDistance(): number {
    return this.taxiSummaries.reduce((sum, t) => sum + t.totalDistance, 0);
  }

  isExpandedDriverRow = (_: number, row: any) => this.expandedDriverId === row.driver._id;


}
