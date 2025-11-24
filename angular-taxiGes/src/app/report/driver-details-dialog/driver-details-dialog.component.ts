import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-driver-details-dialog',
  standalone: false,
  templateUrl: './driver-details-dialog.component.html',
  styleUrls: ['./driver-details-dialog.component.css']
})
export class DriverDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<DriverDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { driver: any }
  ) { }

  onClose(): void {
    this.dialogRef.close();
  }
}
