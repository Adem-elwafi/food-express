import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { TactileMenuComponent } from './tactile-menu.component';

describe('TactileMenuComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TactileMenuComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('cycles mobile signature items cleanly on tab/prev/next', () => {
    const fixture = TestBed.createComponent(TactileMenuComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    expect(comp.items.length).toBe(4);
    expect(comp.activeMobileIndex()).toBe(0);

    comp.nextMobile();
    expect(comp.activeMobileIndex()).toBe(1);

    comp.prevMobile();
    expect(comp.activeMobileIndex()).toBe(0);

    comp.prevMobile();
    expect(comp.activeMobileIndex()).toBe(3);

    comp.setMobileIndex(2);
    expect(comp.activeMobileItem().shortName).toBe('Harissa');
  });
});
