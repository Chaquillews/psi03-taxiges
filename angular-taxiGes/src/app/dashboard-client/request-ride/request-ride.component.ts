import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AddressService } from '../../address/address.service';
import { Address } from '../../address/address';
import { TripRequest } from '../../trip/trip';
import { TripService } from '../../trip/trip.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-request-ride',
  standalone: false,
  templateUrl: './request-ride.component.html',
  styleUrls: ['./request-ride.component.css']
})
export class RequestRideComponent implements OnInit {

  requestRideForm!: FormGroup;
  clientId: string;
  errorMessage?: string;

  o_door: string = '';
  o_street: string = '';
  o_zipCode: string = '';
  o_locality: string = '';

  d_door: string = '';
  d_street: string = '';
  d_zipCode: string = '';
  d_locality: string = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private addressService: AddressService,
    private tripService: TripService,
    private route: ActivatedRoute,
    private dialogRef: MatDialogRef<RequestRideComponent>
  ) {
    this.clientId = data.clientId;
  }

  ngOnInit(): void {
    this.initializeForm();
    this.getCurrentLocation();
  }

  initializeForm(): void {
    this.requestRideForm = this.fb.group({
      o_door: [''],
      o_street: ['', Validators.required],
      o_zipCode: ['', Validators.required],
      o_locality: ['', Validators.required],

      d_door: [''],
      d_street: ['', Validators.required],
      d_zipCode: ['', Validators.required],
      d_locality: ['', Validators.required],

      people: [1, [Validators.required, Validators.min(1)]],
      comfort: ['', Validators.required]
    });
  }

  lookupLocality(type: 'origin' | 'destination'): void {
    this.errorMessage = '';

    const zipCodeControl = this.requestRideForm.get(type === 'origin' ? 'o_zipCode' : 'd_zipCode');
    const localityControl = this.requestRideForm.get(type === 'origin' ? 'o_locality' : 'd_locality');

    const zip = zipCodeControl?.value;

    const locality = this.addressService.lookupLocalityByZipCode(zip);

    if (locality) {
      localityControl?.setValue(locality);
    } else {
      localityControl?.setValue('');
      this.errorMessage = /^\d{4}-\d{3}$/.test(zip) ? 'Código postal não encontrado' : 'Código postal inválido. Ex: 1234-567';
    }
  }

  getCurrentLocation(): void {
    this.addressService.getCurrentLocation()
      .then(coords => { return this.addressService.coordsToAddress(coords); })
      .then(address => {
        if (address) {
          this.requestRideForm.patchValue({
            o_street: address.street,
            o_zipCode: address.zipCode,
            o_locality: address.locality
          });
        } else {
          this.errorMessage = 'Não é possível determinar a morada a partir da localização atual.';
        }
      })
      .catch(err => {
        this.errorMessage = err instanceof Error ? err.message : String(err);
      });
  }

  async submit(): Promise<void> {
    if (this.requestRideForm.invalid) {
      this.errorMessage = "Por favor, preencha todos os campos obrigatórios.";
      return;
    }

    const formValues = this.requestRideForm.value;

    const origin: Address = {
      door: formValues.o_door,
      street: formValues.o_street,
      zipCode: formValues.o_zipCode,
      locality: formValues.o_locality
    };

    const destination: Address = {
      door: formValues.d_door,
      street: formValues.d_street,
      zipCode: formValues.d_zipCode,
      locality: formValues.d_locality
    };

    const tripRequest: TripRequest = {
      client: this.clientId,
      passengerCount: formValues.people,
      comfort: formValues.comfort,
      origin: origin,
      destination: destination
    }

    this.tripService.requestTrip(tripRequest).subscribe({
      next: (response: any) => {
        console.log("Trip request created:", response);
        this.dialogRef.close();
      },
      error: (err: any) => {
        console.error("Error creating trip request:", err);
        this.errorMessage = "Falha ao criar pedido de viagem. Tente novamente.";
      }
    });
  }

}