import { Injectable, NgZone, inject } from '@angular/core';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../gsap.setup';

@Injectable({ providedIn: 'root' })
export class LenisService {
  private readonly ngZone = inject(NgZone);
  private lenis: Lenis | null = null;
  private tickerFn: ((time: number) => void) | null = null;
  private scrollListeners = new Set<(scrollY: number) => void>();

  init(paused = false): void {
    if (this.lenis || typeof window === 'undefined') return;

    this.ngZone.runOutsideAngular(() => {
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.4,
        infinite: false,
        autoRaf: false,
      });

      this.lenis = lenis;

      lenis.on('scroll', ({ scroll }: { scroll: number }) => {
        ScrollTrigger.update();
        this.scrollListeners.forEach((cb) => cb(scroll));
      });

      const tickerFn = (time: number) => {
        lenis.raf(time * 1000);
      };
      this.tickerFn = tickerFn;
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);

      if (paused) {
        lenis.stop();
        lenis.scrollTo(0, { immediate: true });
      }
    });
  }

  onScroll(cb: (scrollY: number) => void): () => void {
    this.scrollListeners.add(cb);
    return () => this.scrollListeners.delete(cb);
  }

  pause(): void {
    this.lenis?.stop();
  }

  resume(): void {
    this.lenis?.start();
  }

  scrollTo(target: string | number | HTMLElement, immediate = false): void {
    if (this.lenis) {
      this.lenis.start();
      this.lenis.scrollTo(target, {
        immediate,
        duration: immediate ? 0 : 0.85,
      });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
    }
  }

  resize(): void {
    this.lenis?.resize();
    ScrollTrigger.refresh();
  }

  destroy(): void {
    if (this.tickerFn) {
      gsap.ticker.remove(this.tickerFn);
      this.tickerFn = null;
    }
    this.lenis?.destroy();
    this.lenis = null;
    this.scrollListeners.clear();
  }
}
