import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaxiDetailsDialogComponent } from './taxi-details-dialog.component';

describe('TaxiDetailsDialogComponent', () => {
  let component: TaxiDetailsDialogComponent;
  let fixture: ComponentFixture<TaxiDetailsDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaxiDetailsDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaxiDetailsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
