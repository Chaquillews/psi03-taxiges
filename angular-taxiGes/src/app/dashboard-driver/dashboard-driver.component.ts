import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { map } from 'rxjs';
import { format } from 'date-fns';
import { Driver } from '../driver/driver';
import { Taxi } from '../taxi/taxi';
import { Shift } from '../shift/shift';
import { Trip, TripRequest } from '../trip/trip';
import { Address } from '../address/address';
import { DriverService } from '../driver/driver.service';
import { ShiftService } from '../shift/shift.service';
import { TripService } from '../trip/trip.service';
import { AddressService } from '../address/address.service';
import { RequestTaxiComponent } from '../driver/request-taxi/request-taxi.component';

@Component({
  selector: 'app-dashboard-driver',
  standalone: false,
  templateUrl: './dashboard-driver.component.html',
  styleUrls: ['./dashboard-driver.component.css']
})
export class DashboardDriverComponent implements OnInit {
  driver?: Driver;
  requests: TripRequest[] = [];
  shifts: Shift[] = [];
  currentShift?: Shift;
  currentTrip?: Trip;

  constructor(
    private activeRoute: ActivatedRoute,
    private driverService: DriverService,
    private shiftService: ShiftService,
    private addressService: AddressService,
    private tripService: TripService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.getDriver()
      .then(() => this.getShifts())
      .then(() => this.getCurrentShift())
      .then(() => this.getTripRequests())
      .then(() => this.getCurrentTrip())
      .catch((err) => {
        console.error('Error during initialization:', err);
      });
  }

  getDriver(): Promise<void> {
    const driverId = this.activeRoute.snapshot.paramMap.get('id');
    if (!driverId) return Promise.resolve();
    return new Promise((resolve, reject) => {
      this.driverService.getDriver(driverId).subscribe({
        next: (driver) => { this.driver = driver; resolve(); },
        error: (err) => reject(err),
      });
    });
  }

  getShifts(): Promise<void> {
    if (!this.driver?.id) return Promise.resolve();
    return new Promise((resolve, reject) => {
      this.shiftService.getDriverShifts(this.driver!.id).pipe(
        map((shifts) => shifts.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()))
      ).subscribe({
        next: (sortedShifts) => { this.shifts = sortedShifts; resolve(); },
        error: (err) => reject(err),
      });
    });
  }

  getCurrentShift(): Promise<void> {
    if (!this.shifts || this.shifts.length === 0) return Promise.resolve();
    return new Promise((resolve) => {
      const now = new Date().getTime();
      this.currentShift = this.shifts.find(shift => {
        const start = new Date(shift.startTime).getTime();
        const end = new Date(shift.endTime).getTime();
        return now >= start && now <= end;
      });
      resolve();
    });
  }

  getTripRequests(): void {
    this.addressService
      .getCurrentLocation()
      .catch((err) => {
        console.warn('Could not get current location. Using default coords.');
        return { latitude: 38.756734, longitude: -9.155412 };
      })
      .then((currentCoords) => {
        this.tripService.getTripRequests().subscribe(async (requests) => {
          // Filter requests by comfort level
          const filteredRequests = requests.filter(
            req => req.comfort === this.currentShift?.taxi.comfort
          );

          // Enrich filtered requests with distance
          const enrichedRequests = await Promise.all(
            filteredRequests.map(async (request: TripRequest) => {
              const originCoords = await this.addressService.addressToCoords(request.origin);
              const distance = originCoords
                ? this.addressService.calculateDistance(currentCoords, originCoords)
                : Number.MAX_VALUE;
              return { ...request, distanceToDriver: distance };
            })
          );

          this.requests = enrichedRequests.sort((a, b) => a.distanceToDriver - b.distanceToDriver);
        });
      });
  }

  getCurrentTrip(): void {
    if (!this.currentShift) return;
    this.tripService.getTripsByShift(this.currentShift.id!).subscribe(trips => {
      this.currentTrip = trips.find(trip => ['Accepted', 'Confirmed', 'Ongoing'].includes(trip.status));
    });
  }

  displayDate(date: string | Date): string {
    return format(new Date(date), 'dd/MM/yyyy HH:mm');
  }

  displayAddress(address: Address): string {
    const door = address.door ? ", " + address.door : "";
    return `${address.street}${door}\n${address.zipCode} ${address.locality} `;
  }

  displayTaxi(taxi: Taxi): string {
    return `${taxi.brand} ${taxi.model} (${taxi.plate})`;
  }

  displayShift(shift: Shift): string {
    return `${this.displayDate(shift.startTime)} - ${this.displayDate(shift.endTime)}`;
  }

  requestTaxi(): void {
    if (this.driver?.id) {
      const dialogRef = this.dialog.open(RequestTaxiComponent, { data: { driver: this.driver }, });
      dialogRef.afterClosed().subscribe(async (result) => {
        if (result) {
          try {
            await this.getShifts();
            await this.getCurrentShift();
          } catch (err) {
            console.error('Failed to refresh shifts:', err);
          }
        }
      });
    }
  }

  onAcceptRequest(request: TripRequest): void {
    this.acceptRequest(request)
      .then(() => this.getTripRequests())
      .catch((err) => console.error('Erro ao aceitar pedido:', err));
  }

  acceptRequest(request: TripRequest): Promise<void> {
    if (!this.currentShift) return Promise.resolve();
    return new Promise((resolve, reject) => {
      request.shift = this.currentShift!.id;
      this.tripService.acceptTrip(request).subscribe({
        next: (trip) => { this.currentTrip = trip; resolve(); },
        error: (err) => { reject(err); }
      });
    });
  }

  registerCurrentTrip() {

  }

}
