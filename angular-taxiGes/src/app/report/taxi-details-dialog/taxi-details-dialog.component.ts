import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-taxi-details-dialog',
  standalone: false,
  templateUrl: './taxi-details-dialog.component.html',
  styleUrls: ['./taxi-details-dialog.component.css']
})
export class TaxiDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<TaxiDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { taxi: any }
  ) { }

  onClose(): void {
    this.dialogRef.close();
  }
}
