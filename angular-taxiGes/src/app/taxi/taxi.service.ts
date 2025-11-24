import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { Observable, tap } from 'rxjs';

import { Taxi } from './taxi';
import { MessageService } from '../messages/message.service';

@Injectable({
  providedIn: 'root',
})
export class TaxiService {
  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };

  private taxisUrl = 'http://appserver.alunos.di.fc.ul.pt:3053/taxis';

  constructor(
    private http: HttpClient,
    private messageService: MessageService
  ) { }

  private log(message: string) {
    this.messageService.add(`TaxiService: ${message}`);
  }

  getTaxi(id: string): Observable<Taxi> {
    const url = `${this.taxisUrl}/${id}`;
    return this.http
      .get<Taxi>(url)
      .pipe(tap((_) => this.log(`Fetched taxi id=${id}`)));
  }

  getTaxis(): Observable<Taxi[]> {
    const url = this.taxisUrl;
    return this.http
      .get<Taxi[]>(url)
      .pipe(tap((_) => this.log('Fetched taxis')));
  }

  addTaxi(taxi: Taxi): Observable<Taxi> {
    const url = this.taxisUrl;
    return this.http.post<Taxi>(url, taxi, this.httpOptions).pipe(
      tap((newTaxi: Taxi) => this.log(`Added taxi w/ plate=${newTaxi.plate}`))
    );
  }

  updateTaxi(id: string, taxi: Taxi): Observable<Taxi> {
    const url = `${this.taxisUrl}/${id}`;
    return this.http.put<Taxi>(url, taxi, this.httpOptions).pipe(
      tap(_ => this.log(`Updated taxi id=${id}`))
    );
  }

  deleteTaxi(taxi: Taxi): Observable<void> {
    const url = `${this.taxisUrl}/${taxi.id}`;
    return this.http.delete<void>(url).pipe(
      tap(_ => this.log(`Deleted taxi id=${taxi.id}`))
    );
  }

}
