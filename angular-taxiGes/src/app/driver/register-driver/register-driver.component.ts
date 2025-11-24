import { Component, OnInit, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { catchError, map, of, switchMap } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Driver } from '../driver';
import { DriverService } from '../driver.service';
import { AddressService } from '../../address/address.service';

@Component({
  selector: 'app-register-driver',
  standalone: false,
  templateUrl: './register-driver.component.html',
  styleUrls: ['./register-driver.component.css']
})
export class RegisterDriverComponent implements OnInit {

  driverForm!: FormGroup;
  errorMessage?: string;
  currentYear = new Date().getFullYear();

  constructor(
    private fb: FormBuilder,
    private driverService: DriverService,
    private addressService: AddressService,
    private dialogRef: MatDialogRef<RegisterDriverComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { mode: 'create' | 'edit', driver?: Driver }
  ) { }


  ngOnInit(): void {
    this.initializeForm();
    this.driverForm.get('address.zipCode')?.valueChanges.subscribe(() => { this.lookupLocality(); });

    if (this.data.mode === 'edit' && this.data.driver)
      this.driverForm.patchValue(this.data.driver);
  }

  private initializeForm(): void {
    this.driverForm = this.fb.group({
      nif: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ'.-\s]+$/)]],
      gender: ['', Validators.required],
      birthYear: ['', [Validators.required, Validators.min(1900), Validators.max(this.currentYear - 18),]],
      license: ['', Validators.required],
      address: this.fb.group({
        street: ['', Validators.required],
        door: [''],
        zipCode: ['', Validators.required],
        locality: ['', Validators.required],
      }),
    });
  }

  lookupLocality(): void {
    const zipControl = this.driverForm.get('address.zipCode');
    const localityControl = this.driverForm.get('address.locality');

    if (!zipControl || !localityControl) return;

    const zipCode = zipControl.value;
    const locality = this.addressService.lookupLocalityByZipCode(zipCode);

    if (locality) {
      localityControl.setValue(locality);
    } else {
      localityControl.setValue('');
      localityControl.setErrors({ invalidZipCode: true });
    }
  }

  createDriver(): void {
    if (this.driverForm.valid) {
      const formValue = this.driverForm.value;

      this.driverService.getDrivers().pipe(
        map(drivers => {
          const licenseExists = drivers.some(driver => driver.license === formValue.license);
          if (licenseExists)
            throw new Error('O número da licença já existe.');

          const nifExists = drivers.some(driver => driver.nif === formValue.nif);
          if (nifExists)
            throw new Error('O NIF já está em uso.');

          return formValue;
        }),
        switchMap(driverData => this.driverService.addDriver(driverData)),
        catchError(error => {
          this.errorMessage = error.message || error?.error?.error || 'Erro ao adicionar condutor.';
          return of(null);
        })
      ).subscribe(response => { if (response) this.dialogRef.close(response); });
    }
  }

  editDriver(): void {
    if (this.driverForm.valid && this.data.driver) {
      const formValue = this.driverForm.value;
      const currentDriverId = this.data.driver.id;

      this.driverService.getDrivers().pipe(
        map(drivers => {
          const licenseExists = drivers.some(driver =>
            driver.license === formValue.license && driver.id !== currentDriverId
          );
          if (licenseExists)
            throw new Error('O número da licença já existe.');

          const nifExists = drivers.some(driver =>
            driver.nif === formValue.nif && driver.id !== currentDriverId
          );
          if (nifExists)
            throw new Error('O NIF já está em uso.');

          return { ...formValue, id: currentDriverId };
        }),
        switchMap(driverData => this.driverService.updateDriver(driverData)),
        catchError(error => {
          this.errorMessage = error.message || error?.error?.error || 'Erro ao atualizar condutor.';
          return of(null);
        })
      ).subscribe(response => {
        if (response) this.dialogRef.close(response);
      });
    }
  }

}
