import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidatorFn, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { catchError, map, startWith } from 'rxjs/operators';
import { Taxi } from '../../taxi/taxi';
import { ShiftService } from '../../shift/shift.service';
import { Observable, of } from 'rxjs';
import { Driver } from '../driver';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TaxiService } from '../../taxi/taxi.service';

@Component({
  selector: 'app-request-taxi',
  standalone: false,
  templateUrl: './request-taxi.component.html',
  styleUrls: ['./request-taxi.component.css']
})
export class RequestTaxiComponent {
  requestTaxiForm!: FormGroup;
  suggestedEndDate?: Date;
  driver?: Driver;
  availableTaxis: Taxi[] = [];

  constructor(
    private fb: FormBuilder,
    private taxiService: TaxiService,
    private shiftService: ShiftService,
    @Inject(MAT_DIALOG_DATA) public data: { driver: Driver },
    private dialogRef: MatDialogRef<RequestTaxiComponent>
  ) { }

  ngOnInit(): void {
    this.driver = this.data.driver;
    this.initializeForm();
    this.setCustomValidators();
    this.watchStartDate();
    this.requestTaxiForm.valueChanges.subscribe(() => {
      this.populateAvailableTaxis();
    });
  }

  private initializeForm(): void {
    this.requestTaxiForm = this.fb.group({
      startDate: [this.formatDateForDatetimeLocal(new Date()), Validators.required],
      endDate: [null, Validators.required, this.shiftAvailabilityValidator()],
      taxiId: [null, Validators.required]
    });
  }

  private setCustomValidators(): void {
    const combinedValidators: ValidatorFn = Validators.compose([
      this.dateRangeValidator,
      this.dateLessThan8HoursValidator,
      this.startDateInFutureValidator
    ])!;
    this.requestTaxiForm.setValidators(combinedValidators);
  }

  private watchStartDate(): void {
    this.requestTaxiForm.get('startDate')!.valueChanges
      .pipe(startWith(null))
      .subscribe((start: Date) => {
        if (start instanceof Date) {
          const newSuggestion = new Date(start);
          newSuggestion.setMinutes(newSuggestion.getMinutes() + 1);
          this.suggestedEndDate = newSuggestion;
        } else {
          this.suggestedEndDate = undefined;
        }
      });
  }

  private startDateInFutureValidator(group: AbstractControl): { [key: string]: boolean } | null {
    const start = new Date(group.get('startDate')?.value);
    const now = new Date();

    if (start && start.getTime() <= now.getTime()) {
      return { startDateNotInFuture: true };
    }

    return null;
  }

  private dateRangeValidator(group: AbstractControl): { [key: string]: boolean } | null {
    const start = new Date(group.get('startDate')?.value);
    const end = new Date(group.get('endDate')?.value);

    if (start && end && end <= start) {
      return { dateInvalid: true };
    }
    return null;
  }

  private dateLessThan8HoursValidator(group: AbstractControl): { [key: string]: boolean } | null {
    const start = new Date(group.get('startDate')?.value);
    const end = new Date(group.get('endDate')?.value);

    if (start && end) {
      const diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      if (diff > 8) {
        return { shiftTooLong: true };
      }
    }
    return null;
  }

  private formatDateForDatetimeLocal(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  private shiftAvailabilityValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      const start = new Date(this.requestTaxiForm?.get('startDate')?.value);
      const end = new Date(control.value);

      if (!this.driver?.id || !start || !end || isNaN(start.getTime()) || isNaN(end.getTime())) {
        return of(null);
      }

      return this.shiftService.checkShiftAvailability(this.driver!.id, start, end).pipe(
        map(isAvailable => isAvailable ? null : { shiftOverlap: true }),
        catchError(() => of(null))
      );
    };
  }

  get isShiftTimeValid(): boolean {
    return this.requestTaxiForm &&
      !this.requestTaxiForm.errors?.['dateInvalid'] &&
      !this.requestTaxiForm.errors?.['shiftTooLong'] &&
      !this.requestTaxiForm.get('endDate')?.errors?.['shiftOverlap'];
  }

  populateAvailableTaxis(): void {
    if (!this.isShiftTimeValid) {
      this.availableTaxis = [];
      return;
    }

    const startControl = this.requestTaxiForm.get('startDate');
    const endControl = this.requestTaxiForm.get('endDate');

    if (startControl?.value && endControl?.value) {
      const start = new Date(startControl.value);
      const end = new Date(endControl.value);

      this.shiftService.getAvailableTaxis(start, end).subscribe(taxis => {
        this.availableTaxis = taxis;
      });
    }
  }

  submit(): void {
    if (this.requestTaxiForm.invalid) return;

    const formValues = this.requestTaxiForm.value;

    const shiftPayload = {
      driver: this.driver!.id,
      startTime: formValues.startDate,
      endTime: formValues.endDate,
      taxi: formValues.taxiId
    };

    this.shiftService.addShift(shiftPayload).subscribe({
      next: () => this.dialogRef.close('Shift added successfully'),
      error: err => {
        console.error('Failed to add shift', err);
        this.dialogRef.close('Failed to add shift');
      }
    });
  }


}
