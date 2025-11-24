import { Injectable } from '@angular/core';
import { Taxi } from '../taxi/taxi';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { MessageService } from '../messages/message.service';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { Shift } from './shift';

@Injectable({
  providedIn: 'root'
})
export class ShiftService {

  private shiftsUrl = 'http://appserver.alunos.di.fc.ul.pt:3053/shifts';

  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };

  constructor(private http: HttpClient, private messageService: MessageService) { }

  private log(message: string) {
    this.messageService.add(`ShiftService: ${message}`);
  }

  checkShiftAvailability(driverId: string, startDate: Date, endDate: Date): Observable<boolean> {
    return this.getDriverShifts(driverId).pipe(
      map((shifts: Shift[]) => {
        for (const shift of shifts) {
          const shiftStart = new Date(shift.startTime).getTime();
          const shiftEnd = new Date(shift.endTime).getTime();
          const newStart = startDate.getTime();
          const newEnd = endDate.getTime();

          const overlap = newStart < shiftEnd && newEnd > shiftStart;
          if (overlap) {
            return false;
          }
        }
        return true;
      })
    );
  }

  getDriverShifts(driverId: string): Observable<Shift[]> {
    const url = `${this.shiftsUrl}/driver/${driverId}`;
    return this.http.get<Shift[]>(url).pipe(
      tap(_ => this.log(`fetched shifts for driver id=${driverId}`)),
      catchError(this.handleError<any[]>(`getDriverShifts id=${driverId}`))
    );
  }

  getAvailableTaxis(startDate: Date, endDate: Date): Observable<Taxi[]> {
    const url = `${this.shiftsUrl}/available-taxis`;
    const params = { startTime: startDate, endTime: endDate };
    return this.http.get<Taxi[]>(url, { params: { startTime: startDate.toISOString(), endTime: endDate.toISOString() }, responseType: 'json' as const }).pipe(
      tap(_ => this.log(`fetched available taxis for startTime=${startDate} and endTime=${endDate}`)),
      catchError(this.handleError<Taxi[]>('getAvailableTaxis', []))
    );
  }

  addShift(shift: { driver: string; taxi: string; startTime: Date; endTime: Date; }): Observable<Shift> {
    return this.http.post<Shift>(this.shiftsUrl, shift, this.httpOptions).pipe(
      tap(() => this.log(`added shift`)),
      catchError(this.handleError<Shift>('addShift'))
    );
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} failed: ${error.message}`);
      this.log(`${operation} failed: ${error.message}`);
      return of(result as T);
    };
  }
}
