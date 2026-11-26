import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-dvh bg-[#F5F6FA] flex items-center justify-center p-4 sm:p-6">
      <div class="w-full max-w-4xl bg-white rounded-3xl border border-[#ECEEF3] shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <!-- Left Brand Panel -->
        <div class="md:col-span-5 bg-[#181C26] text-white p-8 flex flex-col justify-between">
          <div>
            <a routerLink="/" class="inline-flex items-center gap-2.5 mb-8">
              <span class="w-9 h-9 rounded-full bg-[#EE5A28] flex items-center justify-center">
                <svg viewBox="0 0 24 24" class="w-5 h-5 text-white" fill="currentColor">
                  <path d="M12 2a10 10 0 1 0 10 10h-8.5a1.5 1.5 0 0 1-1.5-1.5V2Z" />
                </svg>
              </span>
              <span class="font-display font-extrabold text-xl">
                Food<span class="text-[#EE5A28]">Express</span>
              </span>
            </a>
            <h2 class="font-display text-2xl sm:text-3xl font-extrabold mb-3 leading-tight">
              Bon retour parmi nous
            </h2>
            <p class="text-sm text-[#9099AD] leading-relaxed">
              Connectez-vous à votre espace Client, Restaurateur ou Administrateur en un clic.
            </p>
          </div>

          <!-- Quick Demo Account Chips -->
          <div class="mt-8 pt-6 border-t border-white/10 space-y-2.5">
            <p class="font-mono text-[10px] uppercase tracking-widest text-[#EE5A28] font-bold">
              Comptes Démo Rapides
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                (click)="fillDemo('client@foodexpress.tn')"
                class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[#EE5A28] text-xs font-medium transition-colors cursor-pointer"
              >
                Client Démo
              </button>
              <button
                type="button"
                (click)="fillDemo('restaurateur@foodexpress.tn')"
                class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[#EE5A28] text-xs font-medium transition-colors cursor-pointer"
              >
                Restaurateur Démo
              </button>
              <button
                type="button"
                (click)="fillDemo('admin@foodexpress.tn')"
                class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[#EE5A28] text-xs font-medium transition-colors cursor-pointer"
              >
                Admin Démo
              </button>
            </div>
          </div>
        </div>

        <!-- Right Form -->
        <div class="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <h1 class="font-display text-2xl font-extrabold text-[#181C26] mb-1">Connexion</h1>
          <p class="text-sm text-[#646D82] mb-6">Entrez vos identifiants pour continuer.</p>

          @if (errorMsg()) {
            <div class="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {{ errorMsg() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-[#2F3648] mb-1.5">Adresse Email</label>
              <input
                type="email"
                formControlName="email"
                placeholder="ahmed@foodexpress.tn"
                class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-[#2F3648] mb-1.5">Mot de passe</label>
              <input
                type="password"
                formControlName="password"
                placeholder="••••••••"
                class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
              />
            </div>

            <button
              type="submit"
              [disabled]="loading() || form.invalid"
              class="w-full py-3.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] disabled:bg-[#C3C9D6] text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-[#EE5A28]/20 cursor-pointer"
            >
              {{ loading() ? 'Connexion en cours...' : 'Se Connecter' }}
            </button>
          </form>

          <div class="mt-6 flex items-center justify-between text-xs text-[#646D82]">
            <span>Pas encore de compte ?</span>
            <a routerLink="/register" class="text-[#EE5A28] font-bold hover:underline">
              Créer un compte Client →
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  fillDemo(email: string): void {
    this.form.patchValue({ email, password: 'Password123!' });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set(null);

    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.router.navigate([this.auth.defaultRouteForRole(res.user.role)]);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Identifiants invalides.');
      },
    });
  }
}
