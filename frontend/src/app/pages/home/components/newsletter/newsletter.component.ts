import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section id="newsletter" class="py-16 bg-[#EE5A28] px-6 text-white">
      <div class="max-w-2xl mx-auto text-center">
        <span class="font-mono text-[11px] uppercase tracking-[0.26em] text-white/80 block mb-2">
          OFFRES EXCLUSIVES FOODEXPRESS
        </span>
        <h2 class="font-display text-3xl md:text-4xl font-extrabold mb-3">
          Restez Informé des Nouveaux Menus
        </h2>
        <p class="text-white/85 font-body text-sm sm:text-base mb-8">
          Recevez nos codes promotionnels, nouveaux restaurants partenaires et menus de saison.
        </p>

        <form
          (ngSubmit)="submit()"
          class="flex flex-col sm:flex-row max-w-md mx-auto bg-white/15 backdrop-blur-sm p-1.5 rounded-3xl sm:rounded-full border border-white/25 shadow-lg"
        >
          <input
            type="email"
            [(ngModel)]="email"
            name="email"
            required
            placeholder="Votre adresse email..."
            class="flex-grow px-5 py-3 bg-transparent text-white placeholder-white/75 focus:outline-none text-sm"
          />
          <button
            type="submit"
            class="bg-white text-[#EE5A28] hover:bg-[#181C26] hover:text-white rounded-full px-7 py-3 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shrink-0"
          >
            S’inscrire
          </button>
        </form>

        @if (subscribed()) {
          <p class="mt-4 font-mono text-xs bg-white/20 inline-block px-4 py-1.5 rounded-full">
            Merci ! Vous recevrez prochainement nos offres FoodExpress.
          </p>
        }
      </div>
    </section>
  `,
})
export class NewsletterComponent {
  email = '';
  readonly subscribed = signal(false);

  submit(): void {
    if (!this.email.trim()) return;
    this.subscribed.set(true);
    this.email = '';
  }
}
