import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AppShellComponent],
  template: `
    <app-shell pageTitle="Mon Profil" [showSearch]="false">
      <div class="max-w-4xl space-y-6">
        <!-- Personal Info -->
        <section class="bg-white rounded-3xl border border-[#ECEEF3] p-6 sm:p-8 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#ECEEF3]">
            <div>
              <h2 class="font-display font-extrabold text-xl text-[#181C26]">
                Informations Personnelles
              </h2>
              <p class="text-xs text-[#646D82]">
                Rôle : <span class="font-mono uppercase text-[#EE5A28] font-bold">{{ auth.userRole() }}</span> · {{ auth.currentUser()?.email }}
              </p>
            </div>
            <div class="flex items-center gap-2.5">
              <a
                routerLink="/my-orders"
                class="px-4 py-2 rounded-xl bg-[#FFF0EB] text-[#EE5A28] text-xs font-bold hover:bg-[#EE5A28] hover:text-white transition-colors"
              >
                Anciennes Commandes
              </a>
              <button
                type="button"
                (click)="auth.logout(true)"
                class="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-50 cursor-pointer"
              >
                Se déconnecter
              </button>
            </div>
          </div>

          @if (profileMsg()) {
            <div class="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              {{ profileMsg() }}
            </div>
          }

          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold text-[#2F3648] mb-1">Nom</label>
                <input
                  type="text"
                  formControlName="nom"
                  class="w-full px-4 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#2F3648] mb-1">Prénom</label>
                <input
                  type="text"
                  formControlName="prenom"
                  class="w-full px-4 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#2F3648] mb-1">Téléphone</label>
                <input
                  type="text"
                  formControlName="telephone"
                  class="w-full px-4 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
                />
              </div>
            </div>

            <button
              type="submit"
              [disabled]="profileForm.invalid"
              class="px-6 py-2.5 rounded-xl bg-[#EE5A28] hover:bg-[#D94A1A] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Enregistrer les modifications
            </button>
          </form>
        </section>

        <!-- Password Update -->
        <section class="bg-white rounded-3xl border border-[#ECEEF3] p-6 sm:p-8 shadow-xs">
          <h2 class="font-display font-extrabold text-xl text-[#181C26] mb-4">
            Modifier le Mot de Passe
          </h2>

          @if (pwdMsg()) {
            <div class="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              {{ pwdMsg() }}
            </div>
          }
          @if (pwdErr()) {
            <div class="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {{ pwdErr() }}
            </div>
          }

          <form [formGroup]="pwdForm" (ngSubmit)="updatePassword()" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold text-[#2F3648] mb-1">Mot de passe actuel</label>
                <input
                  type="password"
                  formControlName="currentPassword"
                  class="w-full px-4 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#2F3648] mb-1">Nouveau mot de passe</label>
                <input
                  type="password"
                  formControlName="newPassword"
                  class="w-full px-4 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
                />
              </div>
              <div>
                <label class="block text-xs font-bold text-[#2F3648] mb-1">Confirmation</label>
                <input
                  type="password"
                  formControlName="confirmation"
                  class="w-full px-4 py-2.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-sm focus:outline-none focus:border-[#EE5A28]"
                />
              </div>
            </div>
            <button
              type="submit"
              [disabled]="pwdForm.invalid"
              class="px-6 py-2.5 rounded-xl bg-[#181C26] hover:bg-[#EE5A28] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Mettre à jour le mot de passe
            </button>
          </form>
        </section>
      </div>
    </app-shell>
  `,
})
export class ProfileComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  readonly profileMsg = signal<string | null>(null);
  readonly pwdMsg = signal<string | null>(null);
  readonly pwdErr = signal<string | null>(null);

  readonly profileForm = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    telephone: ['', Validators.required],
  });

  readonly pwdForm = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmation: ['', Validators.required],
  });

  ngOnInit(): void {
    const u = this.auth.currentUser();
    if (u) {
      this.profileForm.patchValue({ nom: u.nom, prenom: u.prenom, telephone: u.telephone });
    }
    this.auth.getProfile().subscribe({
      next: (res) => {
        if (res.user) {
          this.profileForm.patchValue({
            nom: res.user.nom,
            prenom: res.user.prenom,
            telephone: res.user.telephone,
          });
        }
      },
      error: () => {},
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.profileMsg.set(null);
    this.auth.updateProfile(this.profileForm.getRawValue()).subscribe({
      next: (res) => this.profileMsg.set(res.message || 'Profil mis à jour.'),
      error: () => {},
    });
  }

  updatePassword(): void {
    if (this.pwdForm.invalid) return;
    this.pwdMsg.set(null);
    this.pwdErr.set(null);
    this.auth.changePassword(this.pwdForm.getRawValue()).subscribe({
      next: (res) => {
        this.pwdMsg.set(res.message);
        this.pwdForm.reset();
      },
      error: (err) => this.pwdErr.set(err?.error?.message || 'Erreur lors de la mise à jour.'),
    });
  }
}
