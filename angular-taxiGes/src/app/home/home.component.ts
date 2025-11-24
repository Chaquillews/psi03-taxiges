import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Driver } from '../driver/driver';
import { Client } from '../client/client';
import { DriverService } from '../driver/driver.service';
import { catchError, of, tap } from 'rxjs';
import { ClientService } from '../client/client.service';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { RegisterClientComponent } from '../client/register-client/register-client.component';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  readonly dialog = inject(MatDialog);

  driverLogin!: FormGroup;
  drivers: Driver[] = [];
  selectedDriver: Driver | null = null;
  driverErrorMessage?: string;
  nameFieldDisabled = false;
  nifFieldDisabled = false;

  clientLogin!: FormGroup;
  clients: Client[] = [];
  selectedClient: Client | null = null;
  clientErrorMessage?: string;

  constructor(
    private router: Router,
    private driverService: DriverService,
    private clientService: ClientService) {

    this.driverLogin = new FormGroup({
      driverNif: new FormControl('', Validators.pattern(/^\d{9}$/)),
      driverId: new FormControl('')
    });

    this.clientLogin = new FormGroup({
      clientNif: new FormControl('', Validators.pattern(/^\d{9}$/))
    });
  }

  ngOnInit(): void {
    this.driverService.getDrivers().subscribe(drivers => {
      this.drivers = drivers.sort((a, b) => a.name.localeCompare(b.name));
    });

    this.clientService.getClients().subscribe(clients => {
      this.clients = clients.sort((a, b) => a.nif - b.nif);
    });

    this.clientLogin.get('clientNif')?.valueChanges.subscribe(() => {
      this.clientErrorMessage = '';
    });
  }

  onDriverSelected(driverId: string) {
    this.selectedDriver = this.drivers.find(d => d.id === driverId) || null;

    if (this.selectedDriver) {
      this.driverLogin.get('driverNif')?.setValue(this.selectedDriver.nif);
      this.driverLogin.get('driverNif')?.disable({ emitEvent: false });
    } else {
      this.driverLogin.get('driverId')?.enable({ emitEvent: false });
      this.driverLogin.get('driverNif')?.enable({ emitEvent: false });
    }

  }

  onNifInput() {
    if (this.driverLogin.get('driverNif')?.value) {
      this.driverLogin.get('driverId')?.disable({ emitEvent: false });
    } else {
      this.driverLogin.get('driverId')?.enable({ emitEvent: false });
      this.driverLogin.get('driverNif')?.enable({ emitEvent: false });
    }
  }

  clearDriverSelection() {
    this.selectedDriver = null;
    this.driverLogin.reset();
    this.driverLogin.get('driverNif')?.enable();
  }

  selectDriver() {
    const driverNif = this.driverLogin.get('driverNif')?.value;
    const driverId = this.driverLogin.get('driverId')?.value;

    if (driverId) {
      this.selectedDriver = this.drivers.find(d => d.id === driverId) || null;
      if (this.selectedDriver) this.goToDriver();
    } else if (driverNif) {
      if (!this.driverLogin.get('driverNif')?.valid) {
        this.driverErrorMessage = "NIF inválido.";
        return;
      }

      this.driverService.getDriverByNif(driverNif).pipe(
        tap(driver => {
          this.selectedDriver = driver;
          this.driverErrorMessage = '';
          this.goToDriver();
        }),
        catchError((err: HttpErrorResponse) => {
          this.driverErrorMessage = err.status === 404
            ? "Não existe nenhum motorista com este NIF."
            : "Ocorreu um erro. Por favor, tente novamente.";
          this.selectedDriver = null;
          return of(null);
        })
      ).subscribe();
    } else {
      this.driverErrorMessage = "Por favor, introduza o NIF ou selecione um motorista.";
    }
  }

  selectClient() {
    const clientNif = this.clientLogin.get('clientNif')?.value;
    if (!clientNif) return;

    if (!this.clientLogin.valid) {
      this.clientErrorMessage = "NIF inválido.";
      return;
    }

    this.clientService.getClientByNif(clientNif).pipe(
      tap((client) => {
        this.selectedClient = client;
        this.clientErrorMessage = '';
        this.goToClient();
      }),
      catchError((error: HttpErrorResponse) => {
        this.clientErrorMessage = error.status === 404
          ? "Não existe nenhum cliente com este NIF."
          : "Ocorreu um erro. Por favor, tente novamente.";
        this.selectedClient = null;
        return of(null);
      })
    ).subscribe();
  }

  registerClient(): void {
    const dialogRef = this.dialog.open(RegisterClientComponent);
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.selectedClient = result;
        this.goToClient();
      }
    });
  }

  goToManager() {
    this.router.navigate(['/manager']);
  }

  goToDriver() {
    if (this.selectedDriver) {
      this.driverLogin.reset();
      this.router.navigate([`/driver/${this.selectedDriver.id}`]);
    }
  }

  goToClient() {
    if (this.selectedClient) {
      this.clientLogin.reset();
      this.router.navigate([`/client/${this.selectedClient.id}`]);
    }
  }

}

