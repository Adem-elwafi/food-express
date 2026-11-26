import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HeroSliderComponent } from './hero-slider.component';

describe('HeroSliderComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeroSliderComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders first slide in DT and advances on next/prev/select', () => {
    const fixture = TestBed.createComponent(HeroSliderComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    expect(comp.currentIndex()).toBe(0);
    expect(comp.currentSlide().price).toContain('DT');

    comp.next();
    comp.isAnimating.set(false);
    expect(comp.currentIndex()).toBe(1);

    comp.prev();
    comp.isAnimating.set(false);
    expect(comp.currentIndex()).toBe(0);

    comp.selectSlide(3);
    expect(comp.currentIndex()).toBe(3);
  });

  it('respects isPaused lock and blocks keyboard changes while preloader active', () => {
    const fixture = TestBed.createComponent(HeroSliderComponent);
    fixture.componentRef.setInput('isPaused', true);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.onKeyDown(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(comp.currentIndex()).toBe(0);
  });
});
