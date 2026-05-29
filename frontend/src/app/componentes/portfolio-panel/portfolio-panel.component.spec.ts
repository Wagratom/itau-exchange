import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PortfolioPanelComponent } from './portfolio-panel.component';

describe('PortfolioPanelComponent', () => {
  let component: PortfolioPanelComponent;
  let fixture: ComponentFixture<PortfolioPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PortfolioPanelComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PortfolioPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
