import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { Driver } from './driver';
import { MessageService } from '../messages/message.service';

@Injectable({
  providedIn: 'root'
})
export class DriverService {
  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };

  private driversUrl = 'http://appserver.alunos.di.fc.ul.pt:3053/drivers';

  constructor(
    private http: HttpClient,
    private messageService: MessageService
  ) { }

  private log(message: string) {
    this.messageService.add(`TaxiService: ${message}`);
  }

  getDriver(id: string): Observable<Driver> {
    const url = `${this.driversUrl}/${id}`;
    return this.http.get<Driver>(url).pipe(
      tap((_) => this.log(`fetched driver id=${id}`))
    );
  }

  getDriverByNif(nif: number): Observable<Driver> {
    const url = `${this.driversUrl}/search`;
    return this.http.post<Driver>(url, { nif }, this.httpOptions).pipe(
      tap((_) => this.log(`Fetched driver w/ nif=${nif}`))
    );
  }

  getDrivers(): Observable<Driver[]> {
    const url = this.driversUrl;
    return this.http.get<Driver[]>(url).pipe(
      tap((_) => console.log('fetched drivers'))
    );
  }

  addDriver(driver: Driver) {
    const url = this.driversUrl;
    return this.http.post<Driver>(url, driver, this.httpOptions).pipe(
      tap((newDriver: Driver) => this.log(`Added driver w/ NIF=${newDriver.nif}`))
    );
  }

  updateDriver(driver: Driver): Observable<Driver> {
    const url = `${this.driversUrl}/${driver.id}`;
    return this.http.put<Driver>(url, driver, this.httpOptions).pipe(
      tap((updatedDriver: Driver) => this.log(`Updated driver w/ id=${updatedDriver.id}`))
    );
  }

  deleteDriver(driver:Driver): Observable<void> {
    const url = `${this.driversUrl}/${driver.id}`;
    return this.http.delete<void>(url, this.httpOptions).pipe(
      tap(_ => this.log(`Deleted driver w/ id=${driver.id}`))
    );
  }


}
