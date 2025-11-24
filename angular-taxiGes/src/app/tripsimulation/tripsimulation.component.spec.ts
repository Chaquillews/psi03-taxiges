import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TripsimulationComponent } from './tripsimulation.component';

describe('TripsimulationComponent', () => {
  let component: TripsimulationComponent;
  let fixture: ComponentFixture<TripsimulationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TripsimulationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TripsimulationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
