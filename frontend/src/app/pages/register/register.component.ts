import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

function matchPasswords(group: AbstractControl): ValidationErrors | null {
  const pass = group.get('password')?.value;
  const confirm = group.get('confirmation')?.value;
  return pass && confirm && pass !== confirm ? { mismatch: true } : null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-dvh bg-[#F5F6FA] flex items-center justify-center p-4 sm:p-6">
      <div class="w-full max-w-2xl bg-white rounded-3xl border border-[#ECEEF3] shadow-xl p-7 sm:p-10">
        <div class="flex items-center justify-between mb-6">
          <a routerLink="/" class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-full bg-[#EE5A28] flex items-center justify-center">
              <svg viewBox="0 0 24 24" class="w-4 h-4 text-white" fill="currentColor">
                <path d="M12 2a10 10 0 1 0 10 10h-8.5a1.5 1.5 0 0 1-1.5-1.5V2Z" />
              </svg>
            </span>
            <span class="font-display font-extrabold text-lg text-[#181C26]">
              Food<span class="text-[#EE5A28]">Express</span>
            </span>
          </a>
          <a routerLink="/login" class="text-xs font-bold text-[#EE5A28] hover:underline">
            Déjà inscrit ? Connexion
          </a>
        </div>

        <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-[#181C26] mb-1">
          Créer un compte Client
        </h1>
        <p class="text-sm text-[#646D82] mb-6">
          Inscrivez-vous pour découvrir nos restaurants et commander en ligne.
        </p>

        @if (errorMsg()) {
          <div class="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {{ errorMsg() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-[#2F3648] mb-1.5">Nom *</label>
              <input
                type="text"
                formControlName="nom"
                placeholder="Ali"
                class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-[#2F3648] mb-1.5">Prénom *</label>
              <input
                type="text"
                formControlName="prenom"
                placeholder="Ahmed"
                class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-[#2F3648] mb-1.5">Email *</label>
              <input
                type="email"
                formControlName="email"
                placeholder="ahmed@gmail.com"
                class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-[#2F3648] mb-1.5">Téléphone *</label>
              <input
                type="tel"
                formControlName="telephone"
                placeholder="22123456"
                class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-[#2F3648] mb-1.5">Mot de passe (min 6 car.) *</label>
              <input
                type="password"
                formControlName="password"
                placeholder="••••••••"
                class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-[#2F3648] mb-1.5">Confirmation *</label>
              <input
                type="password"
                formControlName="confirmation"
                placeholder="••••••••"
                class="w-full px-4 py-3 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
              />
            </div>
          </div>

          @if (form.errors?.['mismatch'] && form.get('confirmation')?.touched) {
            <p class="text-xs text-rose-600 font-medium">
              La confirmation ne correspond pas au mot de passe.
            </p>
          }

          <button
            type="submit"
            [disabled]="loading() || form.invalid"
            class="w-full py-3.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] disabled:bg-[#C3C9D6] text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-[#EE5A28]/20 cursor-pointer"
          >
            {{ loading() ? 'Création du compte...' : 'Créer Mon Compte Client' }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group(
    {
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmation: ['', Validators.required],
    },
    { validators: matchPasswords }
  );

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set(null);

    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/restaurants']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || "Erreur lors de l'inscription.");
      },
    });
  }
}
