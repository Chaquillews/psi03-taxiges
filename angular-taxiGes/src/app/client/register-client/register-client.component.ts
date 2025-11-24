import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { catchError, of } from 'rxjs';
import { ClientService } from '../client.service';

@Component({
  selector: 'app-register-client',
  standalone: false,
  templateUrl: './register-client.component.html',
  styleUrls: ['./register-client.component.css']
})
export class RegisterClientComponent implements OnInit {

  clientForm!: FormGroup;
  errorMessage?: string;

  constructor(
    private fb: FormBuilder,
    private clientService: ClientService,
    private dialogRef: MatDialogRef<RegisterClientComponent>) { }

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.clientForm = this.fb.group({
      name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ'’.-\s]+$/)]],
      nif: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      gender: ['', Validators.required]
    });
  }

  submit(): void {
    if (this.clientForm.valid) {
      this.clientService.addClient(this.clientForm.value).pipe(
        catchError(error => {
          this.errorMessage = error?.error?.error;
          return of(null);
        })).subscribe(response => {
          if (response) this.dialogRef.close(response);
        })
    }
  }

}
