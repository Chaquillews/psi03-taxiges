import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from '../messages/message.service';
import { Client } from './client';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };

  private clientsUrl = 'http://appserver.alunos.di.fc.ul.pt:3053/clients';

  constructor(
    private http: HttpClient,
    private messageService: MessageService
  ) { }

  private log(message: string) {
    this.messageService.add(`ClientService: ${message}`);
  }

  getClient(id: string): Observable<Client> {
    const url = `${this.clientsUrl}/${id}`;
    return this.http
      .get<Client>(url)
      .pipe(tap((_) => this.log(`Fetched client id=${id}`)));
  }

  getClientByNif(nif: number): Observable<Client> {
    const url = `${this.clientsUrl}/search`;
    return this.http
      .post<Client>(url, { nif }, this.httpOptions)
      .pipe(tap((_) => this.log(`Fetched client w/ nif=${nif}`)));
  }

  getClients(): Observable<Client[]> {
    const url = this.clientsUrl;
    return this.http
      .get<Client[]>(url)
      .pipe(tap((_) => this.log('Fetched clients')));
  }

  addClient(client: Client): Observable<Client> {
    const url = this.clientsUrl;
    return this.http
      .post<Client>(url, client, this.httpOptions)
      .pipe(
        tap((newClient: Client) =>
          this.log(`Added client w/ nif=${newClient.nif}`)
        )
      );
  }
}
