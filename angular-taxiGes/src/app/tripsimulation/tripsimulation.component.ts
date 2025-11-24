import { Component } from '@angular/core';
import { PricingService } from '../register-price/pricing.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tripsimulation',
  standalone: false,
  templateUrl: './tripsimulation.component.html',
  styleUrls: ['./tripsimulation.component.css']
})
export class TripsimulationComponent {
  selectedComfort: string = 'básico';
  startDateTime: string = '';
  endDateTime: string = '';
  calculatedCost: number | null = null;

  constructor(private pricingService: PricingService, private router: Router) {}

  calculateCost() {
    const start = new Date(this.startDateTime);
    const end = new Date(this.endDateTime);
  
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
      console.error('Datas inválidas');
      this.calculatedCost = null;
      return;
    }
  
    this.pricingService.getPricingConfig().subscribe(config => {
      let cost = 0;
      const basePrice = this.selectedComfort === 'luxuoso' ? config.luxury : config.basic;
      const nightMultiplier = 1 + config.night / 100;
  
      let current = new Date(start);
      while (current < end) {
        const isNight = current.getHours() >= 21 || current.getHours() < 6;
        cost += basePrice * (isNight ? nightMultiplier : 1);
        current.setMinutes(current.getMinutes() + 1);
      }
  
      this.calculatedCost = parseFloat(cost.toFixed(2));
      console.log('Custo calculado:', this.calculatedCost);
    });
  }
  goToViagemSettings(){
    this.router.navigate(['/register-price']);
  }
}
