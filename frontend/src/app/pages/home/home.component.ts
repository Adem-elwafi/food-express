import { AfterViewInit, Component, OnDestroy, inject, signal } from '@angular/core';
import { ScrollTrigger } from '../../core/gsap.setup';
import { LenisService } from '../../core/services/lenis.service';
import { NavbarComponent } from '../../shared/navbar/navbar.component';
import { FooterComponent } from '../../shared/footer/footer.component';
import { PreloaderComponent } from './components/preloader/preloader.component';
import { HeroSliderComponent } from './components/hero-slider/hero-slider.component';
import { CinematicManifestoComponent } from './components/cinematic-manifesto/cinematic-manifesto.component';
import { DiscoveryBarComponent } from './components/discovery-bar/discovery-bar.component';
import { TactileMenuComponent } from './components/tactile-menu/tactile-menu.component';
import { EditorialStoryComponent } from './components/editorial-story/editorial-story.component';
import { VisitUsComponent } from './components/visit-us/visit-us.component';
import { NewsletterComponent } from './components/newsletter/newsletter.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    NavbarComponent,
    FooterComponent,
    PreloaderComponent,
    HeroSliderComponent,
    CinematicManifestoComponent,
    DiscoveryBarComponent,
    TactileMenuComponent,
    EditorialStoryComponent,
    VisitUsComponent,
    NewsletterComponent,
  ],
  template: `
    <div class="bg-[#F5F6FA] text-[#181C26] font-body overflow-x-clip">
      @if (!isPreloaderComplete()) {
        <app-preloader (completed)="onPreloaderComplete()" />
      }

      <app-navbar />

      <!-- Sticky Hero + Curtain Manifesto -->
      <div class="relative z-10 w-full">
        <div class="sticky top-0 z-0 h-dvh w-full overflow-hidden">
          <app-hero-slider [isPaused]="!isPreloaderComplete()" />
        </div>
        <div class="relative z-10">
          <app-cinematic-manifesto />
        </div>
      </div>

      <!-- Screen 1: Live Restaurant Discovery & Categories -->
      <div class="relative z-10">
        <app-discovery-bar />
      </div>

      <!-- Tactile Menu Pinned Rolodex -->
      <div class="relative z-10">
        <app-tactile-menu />
      </div>

      <!-- Pinned Parabolic Arc Story -->
      <div class="relative z-10">
        <app-editorial-story />
      </div>

      <!-- Partner Showcase, Newsletter & Footer -->
      <div class="relative z-10">
        <app-visit-us />
        <app-newsletter />
        <app-footer />
      </div>
    </div>
  `,
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  private readonly lenis = inject(LenisService);
  readonly isPreloaderComplete = signal(false);

  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  ngAfterViewInit(): void {
    this.lenis.init(!this.isPreloaderComplete());
    this.refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
      this.lenis.resize();
    }, 250);
  }

  onPreloaderComplete(): void {
    this.isPreloaderComplete.set(true);
    this.lenis.resume();
    setTimeout(() => {
      ScrollTrigger.refresh();
      this.lenis.resize();
    }, 200);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.lenis.destroy();
  }
}
