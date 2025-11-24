import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestTaxiComponent } from './request-taxi.component';

describe('RequestTaxiComponent', () => {
  let component: RequestTaxiComponent;
  let fixture: ComponentFixture<RequestTaxiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestTaxiComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(RequestTaxiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
