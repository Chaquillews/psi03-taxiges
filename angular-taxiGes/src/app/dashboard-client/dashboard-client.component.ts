import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ClientService } from '../client/client.service';
import { Client } from '../client/client';
import { RequestRideComponent } from './request-ride/request-ride.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-dashboard-client',
  standalone: false,
  templateUrl: './dashboard-client.component.html',
  styleUrls: ['./dashboard-client.component.css']
})
export class DashboardClientComponent {

  readonly dialog = inject(MatDialog);
  client?: Client;

  constructor(
    private activeRoute: ActivatedRoute,
    private clientService: ClientService
  ) { }

  ngOnInit(): void {
    this.getClient();
  }

  getClient(): void {
    const clientId = this.activeRoute.snapshot.paramMap.get('id');
    if (clientId) {
      this.clientService.getClient(clientId).subscribe(client => {
        this.client = client;
      });
    }
  }

  requestRide(): void {
    const dialogRef = this.dialog.open(RequestRideComponent, { data: { clientId: this.client?.id } });
    dialogRef.afterClosed().subscribe(result => { if (result) { return; } });
  }

}
