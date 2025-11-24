import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from '../messages/message.service';
import { Observable, switchMap, tap } from 'rxjs';
import { Trip, TripRequest } from './trip';
import { Shift } from '../shift/shift';

@Injectable({
  providedIn: 'root'
})
export class TripService {
  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };

  private tripsUrl = 'http://appserver.alunos.di.fc.ul.pt:3053/trips';

  constructor(
    private http: HttpClient,
    private messageService: MessageService
  ) { }

  private log(message: string) {
    this.messageService.add(`TripService: ${message}`);
  }

  getTrip(id: string): Observable<Trip> {
    const url = `${this.tripsUrl}/${id}`;
    return this.http.get<Trip>(url).pipe(
      tap((_) => this.log(`Fetched trip id=${id}`))
    );
  }

  getTrips(): Observable<Trip[]> {
    const url = this.tripsUrl;
    return this.http.get<Trip[]>(url).pipe(
      tap((_) => this.log('Fetched trips'))
    );
  }

  getTripsByTimeframe(start: Date, end: Date): Observable<Trip[]> {
    const params = new HttpParams()
      .set('start', start.toISOString())
      .set('end', end.toISOString());

    const url = `${this.tripsUrl}/timeframe`;

    return this.http.get<Trip[]>(url, { params }).pipe(
      tap((_) => this.log(`Fetched trips from ${start.toISOString()} to ${end.toISOString()}`))
    );
  }



  requestTrip(trip: TripRequest): Observable<TripRequest> {
    const url = this.tripsUrl;
    return this.http.post<Trip>(url, trip, this.httpOptions).pipe(
      tap((newTrip: TripRequest) => this.log(`Created trip request w/ id=${newTrip.id}`))
    );
  }

  cancelTrip(trip: Trip | TripRequest): Observable<Trip> {
    const url = `${this.tripsUrl}/${trip.id}/cancel`;
    return this.http.put<Trip>(url, trip, this.httpOptions).pipe(
      tap((updatedTrip: Trip) => this.log(`Canceled trip w/ id=${updatedTrip.id}`))
    );
  }

  acceptTrip(trip: TripRequest): Observable<Trip> {
    const url = `${this.tripsUrl}/${trip.id}/accept`;
    return this.http.put<Trip>(url, trip, this.httpOptions).pipe(
      tap((updatedTrip: Trip) => this.log(`Accepted trip request w/ id=${updatedTrip.id}`))
    );
  }

  confirmTrip(trip: Trip): Observable<Trip> {
    const url = `${this.tripsUrl}/${trip.id}/confirm`;
    return this.http.put<Trip>(url, trip, this.httpOptions).pipe(
      tap((updatedTrip: Trip) => this.log(`Confirmed trip w/ id=${updatedTrip.id}`))
    );
  }

  startTrip(trip: Trip): Observable<Trip> {
    const url = `${this.tripsUrl}/${trip.id}/start`;
    return this.http.put<Trip>(url, trip, this.httpOptions).pipe(
      tap((updatedTrip: Trip) => this.log(`Started trip w/ id=${updatedTrip.id}`))
    );
  }

  endTrip(trip: Trip): Observable<Trip> {
    const url = `${this.tripsUrl}/${trip.id}/end`;
    return this.http.put<Trip>(url, trip, this.httpOptions).pipe(
      tap((updatedTrip: Trip) => this.log(`Ended trip w/ id=${updatedTrip.id}`))
    );
  }

  registerTrip(trip: Trip): Observable<Trip> {
    return this.startTrip(trip).pipe(
      switchMap((startedTrip: Trip) => this.endTrip(startedTrip))
    );
  }

  getTripsByShift(shift: string): Observable<Trip[]> {
    const url = `${this.tripsUrl}/shift/${shift}`;
    return this.http.get<Trip[]>(url).pipe(
      tap(_ => this.log(`Fetched trips with shift=${shift}`))
    );
  }

  getTripsByStatus(status: string): Observable<Trip[]> {
    const url = `${this.tripsUrl}/status?status=${encodeURIComponent(status)}`;
    return this.http.get<Trip[]>(url).pipe(
      tap(_ => this.log(`Fetched trips with status=${status}`))
    );
  }

  getTripRequests(): Observable<TripRequest[]> {
    return this.getTripsByStatus('Requested');
  }


}
