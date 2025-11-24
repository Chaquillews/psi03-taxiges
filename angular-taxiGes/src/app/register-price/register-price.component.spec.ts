import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterPriceComponent } from './register-price.component';

describe('RegisterPriceComponent', () => {
  let component: RegisterPriceComponent;
  let fixture: ComponentFixture<RegisterPriceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RegisterPriceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegisterPriceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
