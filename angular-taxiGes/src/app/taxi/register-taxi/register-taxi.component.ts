import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { catchError, startWith } from 'rxjs/operators';
import { TaxiService } from '../taxi.service';
import { of } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Taxi } from '../taxi';

@Component({
  selector: 'app-register-taxi',
  standalone: false,
  templateUrl: './register-taxi.component.html',
  styleUrls: ['./register-taxi.component.css']
})
export class RegisterTaxiComponent implements OnInit {

  taxiForm!: FormGroup;
  currentYear = new Date().getFullYear();
  selectedBrand: string | null = null;
  platePlaceholder = this.getPlateFormat(this.currentYear);
  filteredBrands: string[] = [];
  filteredModels: string[] = [];

  errorMessage?: string;

  /** Available car brands and their respective models */
  carModels: Record<string, string[]> = {
    Toyota: ['Corolla', 'Yaris', 'Prius'],
    Hyundai: ['Elantra', 'i30', 'Sonata'],
    Volkswagen: ['Golf', 'Polo', 'Passat']
  };

  /** Regex patterns for different plate formats based on the year */
  plateRegex: Record<string, string> = {
    "AA-00-00": '^[A-Z]{2}-\\d{2}-\\d{2}$',
    "AA-00-00 | 00-00-AA": '^([A-Z]{2}-\\d{2}-\\d{2})|(\\d{2}-\\d{2}-[A-Z]{2})$',
    "00-00-AA": '^\\d{2}-\\d{2}-[A-Z]{2}$',
    "00-00-AA | 00-AA-00": '^(\\d{2}-\\d{2}-[A-Z]{2})|(\\d{2}-[A-Z]{2}-\\d{2})$',
    "00-AA-00": '^\\d{2}-[A-Z]{2}-\\d{2}$',
    "00-AA-00 | AA-00-AA": '^(\\d{2}-[A-Z]{2}-\\d{2})|([A-Z]{2}-\\d{2}-[A-Z]{2})$',
    "AA-00-AA": '^[A-Z]{2}-\\d{2}-[A-Z]{2}$'
  }

  // Form Controls for plate, brand, model, and comfort
  plateControl = new FormControl('', [Validators.required, Validators.pattern(this.plateRegex[this.platePlaceholder])]);
  brandControl = new FormControl('', Validators.required);
  modelControl = new FormControl({ value: '', disabled: true }, Validators.required);

  constructor(
    private fb: FormBuilder,
    private taxiService: TaxiService,
    private dialogRef: MatDialogRef<RegisterTaxiComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { mode: 'create' | 'edit', taxi?: Taxi }) {
  }

  ngOnInit(): void {
    this.initializeForm();
    this.listenToYearChanges();
    this.listenToPlateChanges();
    this.filterBrands();
    this.filterModels();

    const brands = Object.keys(this.carModels);
    this.filteredBrands = [...brands];

    if (this.data.mode === 'edit' && this.data.taxi)
      this.populateForm(this.data.taxi);

    console.log(this.data.taxi?.usedInTrip);
    if (this.data.taxi?.usedInTrip)
      this.taxiForm.get('comfort')?.disable();
  }

  /**
   * Initializes the form group with form controls and validators
   */
  private initializeForm(): void {
    const brands = Object.keys(this.carModels);
    this.taxiForm = this.fb.group({
      plate: this.plateControl,
      year: [this.currentYear, [Validators.required, Validators.max(this.currentYear)]],
      brand: this.brandControl,
      model: this.modelControl,
      comfort: [null, Validators.required]
    });
  }

  /**
   * Subscribes to changes in the year field and updates the plate format and regex accordingly
   */
  private listenToYearChanges(): void {
    this.taxiForm.get('year')?.valueChanges.subscribe(year => {
      const format = this.getPlateFormat(year);
      this.platePlaceholder = format;
      const regex = this.plateRegex[format];
      this.plateControl.setValidators([Validators.required, Validators.pattern(regex)]);
      this.plateControl.updateValueAndValidity();
    });
  }

  /**
   * Automatically capitalizes the plate input whenever the user types
   */
  private listenToPlateChanges(): void {
    this.taxiForm.get('plate')?.valueChanges.subscribe(value => {
      const capitalizedValue = value?.toUpperCase();
      this.taxiForm.get('plate')?.setValue(capitalizedValue, { emitEvent: false });
    });
  }

  /**
   * Filters the brands based on user input
   */
  private filterBrands(): void {
    const brands = Object.keys(this.carModels);
    this.brandControl.valueChanges
      .pipe(startWith(''))
      .subscribe(value => {
        const filterValue = value?.toLowerCase() || '';
        this.filteredBrands = brands.filter(b => b.toLowerCase().includes(filterValue));
      });
  }

  /**
   * Filters the models based on the selected brand and user input
   */
  private filterModels(): void {
    this.modelControl.valueChanges
      .pipe(startWith(''))
      .subscribe(value => {
        const filterValue = value?.toLowerCase() || '';
        const models = this.selectedBrand ? this.carModels[this.selectedBrand] || [] : [];
        this.filteredModels = models.filter(m => m.toLowerCase().includes(filterValue));
      });
  }

  /**
   * Determines the plate format based on the selected year
   * @param year The year for which to determine the plate format
   * @returns The plate format as a string
   */
  private getPlateFormat(year: number): string {
    if (year < 1992) return "AA-00-00";
    else if (year === 1992) return "AA-00-00 | 00-00-AA";
    else if (year < 2005) return "00-00-AA";
    else if (year === 2005) return "00-00-AA | 00-AA-00";
    else if (year < 2020) return "00-AA-00";
    else if (year === 2020) return "00-AA-00 | AA-00-AA";
    else return "AA-00-AA";
  }

  private populateForm(taxi: Taxi): void {
    this.taxiForm.patchValue(taxi);
    this.selectedBrand = taxi.brand;
    this.modelControl.enable();
    this.filteredModels = this.carModels[taxi.brand] || [];
  }

  /**
   * Selects a brand and enables the model control field, resetting model values
   * @param brand The selected brand
   */
  selectBrand(brand: string) {
    this.selectedBrand = brand;
    this.modelControl.enable();
    this.modelControl.reset();
    this.filteredModels = this.carModels[brand] || [];
  }

  createTaxi(): void {
    if (this.taxiForm.valid) {
      this.taxiService.addTaxi(this.taxiForm.value).pipe(
        catchError(error => {
          this.errorMessage = error?.error?.error;
          return of(null);
        })).subscribe(response => {
          if (response) this.dialogRef.close(response);
        });
    }
  }

  editTaxi(): void {
    if (this.taxiForm.valid && this.data.taxi?.id) {

      this.taxiService.updateTaxi(this.data.taxi?.id, this.taxiForm.value)
        .pipe(catchError(error => {
          this.errorMessage = error?.error?.error;
          console.error('Error:', error);
          return of(null);
        })).subscribe(response => {
          if (response) this.dialogRef.close(response);
        });
    }
  }

}
