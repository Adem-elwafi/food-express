import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
  viewChild,
} from '@angular/core';
import { gsap } from '../../../../core/gsap.setup';

@Component({
  selector: 'app-cinematic-manifesto',
  standalone: true,
  template: `
    <section
      #container
      id="manifesto"
      class="relative z-10 w-full min-h-dvh bg-white text-[#181C26] overflow-hidden border-t border-[#ECEEF3]"
    >
      <!-- Film Grain & Subtle Coral Radial Glow -->
      <div class="bg-film-grain absolute inset-0 pointer-events-none opacity-[0.025]"></div>
      <div
        class="manifesto-glow absolute inset-0 pointer-events-none"
        style="background: radial-gradient(circle at 50% 42%, rgba(238, 90, 40, 0.1) 0%, rgba(255, 255, 255, 0) 68%)"
      ></div>

      <div
        class="relative w-full min-h-dvh flex flex-col justify-between pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 px-6 sm:px-10 md:px-14 lg:px-20 select-none"
      >
        <!-- Top Micro-Data Row -->
        <div
          class="relative z-10 flex items-center justify-between font-mono text-[10px] sm:text-xs tracking-[0.22em] text-[#EE5A28] uppercase"
        >
          <div class="flex items-center gap-2.5">
            <span class="relative flex h-2 w-2">
              <span
                class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EE5A28] opacity-75"
              ></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-[#EE5A28]"></span>
            </span>
            <span>01 / VISION FOODEXPRESS</span>
          </div>

          <div class="text-right text-[#646D82]">
            <span class="hidden sm:inline">TUNISIE · </span>
            <span>LIVRAISON &lt; 30 MIN</span>
          </div>
        </div>

        <!-- Central Editorial Statement -->
        <div class="relative z-10 max-w-5xl mx-auto my-auto text-center px-2 sm:px-6 py-8">
          <div class="mb-5 font-mono text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#EE5A28] font-semibold">
            PHILOSOPHIE CULINAIRE
          </div>

          <h2
            class="font-display font-extrabold text-[clamp(1.85rem,3.8vw+0.5rem,4.35rem)] leading-[1.15] tracking-tight text-[#181C26]"
          >
            Nous ne livrons pas simplement des repas.
          </h2>

          <div class="my-6 flex items-center justify-center gap-4 opacity-60">
            <span class="h-[1px] w-10 bg-[#EE5A28]"></span>
            <span class="text-[#EE5A28] text-xs font-mono">◆</span>
            <span class="h-[1px] w-10 bg-[#EE5A28]"></span>
          </div>

          <p
            class="font-display font-semibold text-[clamp(1.35rem,2.5vw+0.4rem,3rem)] leading-[1.28] tracking-tight text-[#2F3648]"
          >
            Nous réunissons
            <span class="text-[#EE5A28] hover:text-glow-coral transition-all cursor-default">fraîcheur</span>,
            <span class="text-[#EE5A28] hover:text-glow-coral transition-all cursor-default">savoir-faire</span>
            et
            <span class="text-[#EE5A28] hover:text-glow-coral transition-all cursor-default">chaleur</span>
            des cuisines locales jusqu'à votre
            <span class="text-[#EE5A28] hover:text-glow-coral transition-all cursor-default">table</span>.
          </p>
        </div>

        <!-- Bottom Micro-Data Footnote -->
        <div
          class="relative z-10 flex items-center justify-between font-mono text-[10px] sm:text-xs tracking-[0.2em] text-[#646D82] uppercase"
        >
          <div class="flex flex-col gap-0.5">
            <span class="text-[#EE5A28] font-semibold">ENGAGEMENT QUALITÉ</span>
            <span class="text-[#181C26]/80">CUISINES VÉRIFIÉES · SUIVI EN DIRECT</span>
          </div>

          <div class="text-right flex flex-col gap-0.5">
            <span class="text-[#EE5A28] font-semibold">TERROIR &amp; PASSION</span>
            <span class="text-[#181C26]/80">TUNIS · LA MARSA · LAC</span>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class CinematicManifestoComponent implements AfterViewInit, OnDestroy {
  private readonly containerRef = viewChild<ElementRef<HTMLElement>>('container');
  private readonly ngZone = inject(NgZone);
  private ctx: gsap.Context | null = null;

  ngAfterViewInit(): void {
    const container = this.containerRef()?.nativeElement;
    if (!container) return;

    this.ngZone.runOutsideAngular(() => {
      this.ctx = gsap.context(() => {
        const heroEl = document.getElementById('hero');
        if (heroEl) {
          gsap.to(heroEl, {
            opacity: 0.28,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top bottom',
              end: 'top top',
              scrub: true,
              onLeave: () => {
                heroEl.style.visibility = 'hidden';
                heroEl.style.pointerEvents = 'none';
              },
              onEnterBack: () => {
                heroEl.style.visibility = 'visible';
                heroEl.style.pointerEvents = 'auto';
              },
            },
          });
        }

        gsap.fromTo(
          container.querySelectorAll('.manifesto-glow'),
          { scale: 0.9, opacity: 0.4 },
          {
            scale: 1.2,
            opacity: 0.9,
            ease: 'sine.inOut',
            scrollTrigger: {
              trigger: container,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      }, container);
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
