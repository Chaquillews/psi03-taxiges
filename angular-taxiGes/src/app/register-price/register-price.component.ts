import { Component } from '@angular/core';
import { PricingService } from './pricing.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register-price',
  standalone: false,
  templateUrl: './register-price.component.html',
  styleUrls: ['./register-price.component.css']
})
export class RegisterPriceComponent {
  priceBasic: number = 0.1;
  priceLuxury: number = 0.25;
  nightSurchargePercent: number = 20;

  constructor(private pricingService: PricingService, private router: Router) {}

  ngOnInit() {
    this.pricingService.getPricingConfig().subscribe(config => {
      this.priceBasic = config.basic;
      this.priceLuxury = config.luxury;
      this.nightSurchargePercent = config.night;
    });
  }

  savePrices() {
    const pricingConfig = {
      basic: this.priceBasic,
      luxury: this.priceLuxury,
      night: this.nightSurchargePercent
    };
    this.pricingService.setPricingConfig(pricingConfig).subscribe({
      next: (response) => {
        console.log('Preços guardados com sucesso:', response);
        alert('Preços atualizados com sucesso!');
      },
    });
  }
  get isvalidpricebasic(): boolean{
    return this.priceBasic>0; 
  }
  get isvalidpricelux(): boolean{
    return this.priceLuxury>0; 
  }
  get isvalidpricenoc(): boolean{
    return this.nightSurchargePercent>0; 
  }
  goToRegisterviagem(){
    this.router.navigate(['/tripsimulation']);
  }
}
