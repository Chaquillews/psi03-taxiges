import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private reportUrl = 'http://appserver.alunos.di.fc.ul.pt:3053/report';

  constructor(private http: HttpClient) { }

  getDriverSummary(from: Date, to: Date): Observable<any[]> {
    const params = this.buildParams(from, to);
    return this.http.get<any[]>(`${this.reportUrl}/driver-summary`, { params });
  }

  getTaxiSummary(from: Date, to: Date): Observable<any[]> {
    const params = this.buildParams(from, to);
    return this.http.get<any[]>(`${this.reportUrl}/taxi-summary`, { params });
  }

  getTripsByDriver(driverId: string, from: Date, to: Date): Observable<any[]> {
    const params = this.buildParams(from, to);
    return this.http.get<any[]>(`${this.reportUrl}/trips/drivers/${driverId}`, { params });
  }

  getTripsByTaxi(taxiId: string, from: Date, to: Date): Observable<any[]> {
    const params = this.buildParams(from, to);
    return this.http.get<any[]>(`${this.reportUrl}/trips/taxi/${taxiId}`, { params });
  }

  private buildParams(from: Date, to: Date): HttpParams {
    return new HttpParams()
      .set('from', from.toISOString())
      .set('to', to.toISOString());
  }
}
