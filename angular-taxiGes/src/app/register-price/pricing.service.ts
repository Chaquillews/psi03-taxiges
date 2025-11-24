import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class PricingService {

  private apiUrl = 'http://appserver.alunos.di.fc.ul.pt:3053/pricing';

  constructor(private http: HttpClient) {}

  setPricingConfig(config: { basic: number; luxury: number; night: number }) {
    return this.http.post(this.apiUrl, config);
  }

  getPricingConfig() {
    return this.http.get<{ basic: number; luxury: number; night: number }>(this.apiUrl);
  }
}
