import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { User, UserRole } from '../../core/models';
import { AppShellComponent } from '../../shared/app-shell/app-shell.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [AppShellComponent],
  template: `
    <app-shell
      pageTitle="Administration · Utilisateurs"
      searchPlaceholder="Rechercher un utilisateur (nom, email)..."
      (searchChange)="loadUsers($event)"
    >
      <div class="space-y-4">
        @if (pendingCount() > 0) {
          <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-[#FFF0EB] border border-[#EE5A28]/25">
            <div class="flex items-center gap-2.5">
              <span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#EE5A28] text-white font-mono text-xs font-bold">
                {{ pendingCount() }}
              </span>
              <span class="text-xs sm:text-sm font-bold text-[#B93E14]">
                Demandes Restaurateur en attente ({{ pendingCount() }})
              </span>
            </div>
            <span class="text-[11px] font-medium text-[#B93E14]/80">
              Utilisez les actions Accepter / Refuser dans la liste ci-dessous.
            </span>
          </div>
        }

        @if (feedbackMsg()) {
          <div
            class="px-4 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-2"
            [class]="
              feedbackType() === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            "
          >
            <span>{{ feedbackMsg() }}</span>
            <button
              type="button"
              (click)="feedbackMsg.set(null)"
              class="text-current/70 hover:text-current cursor-pointer font-bold"
            >
              ✕
            </button>
          </div>
        }

        <div class="bg-white rounded-3xl border border-[#ECEEF3] p-5 sm:p-6 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 class="font-display font-extrabold text-lg text-[#181C26]">
              Liste des Utilisateurs ({{ users().length }})
            </h2>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-[#ECEEF3] text-[#646D82] uppercase font-mono">
                  <th class="py-3 pr-4">Nom &amp; Prénom</th>
                  <th class="py-3 pr-4">Email</th>
                  <th class="py-3 pr-4">Téléphone</th>
                  <th class="py-3 pr-4">Rôle</th>
                  <th class="py-3 pr-4">Statut</th>
                  <th class="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#ECEEF3]">
                @for (user of users(); track user._id) {
                  <tr>
                    <td class="py-3.5 pr-4">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-bold text-[#181C26]">{{ user.prenom }} {{ user.nom }}</span>
                        @if (user.restaurateurStatus === 'pending') {
                          <span class="px-2.5 py-0.5 rounded-full bg-[#FFF0EB] text-[#EE5A28] border border-[#EE5A28]/25 font-bold text-[10px] whitespace-nowrap">
                            Demande Resto
                          </span>
                        }
                      </div>
                    </td>
                    <td class="py-3.5 pr-4 text-[#646D82]">{{ user.email }}</td>
                    <td class="py-3.5 pr-4 font-mono text-[#646D82]">{{ user.telephone }}</td>
                    <td class="py-3.5 pr-4">
                      <select
                        [value]="user.role"
                        (change)="onRoleChange(user, $event)"
                        [disabled]="user._id === auth.currentUser()?._id"
                        aria-label="Rôle utilisateur"
                        class="px-2.5 py-1.5 rounded-xl bg-[#F5F6FA] border border-[#ECEEF3] text-[#181C26] font-mono font-bold uppercase text-[11px] focus:outline-none focus:border-[#EE5A28] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <option value="client">client</option>
                        <option value="restaurateur">restaurateur</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td class="py-3.5 pr-4">
                      <span
                        class="px-2.5 py-1 rounded-full font-bold text-[10px]"
                        [class]="user.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'"
                      >
                        {{ user.isActive ? 'Actif' : 'Désactivé' }}
                      </span>
                    </td>
                    <td class="py-3.5 text-right">
                      <div class="inline-flex flex-wrap items-center justify-end gap-1.5">
                        @if (user.restaurateurStatus === 'pending') {
                          <button
                            type="button"
                            (click)="reviewRequest(user, 'approve')"
                            class="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Accepter
                          </button>
                          <button
                            type="button"
                            (click)="reviewRequest(user, 'reject')"
                            class="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Refuser
                          </button>
                        }
                        <button
                          type="button"
                          (click)="toggleActive(user)"
                          [disabled]="user._id === auth.currentUser()?._id"
                          class="px-3.5 py-1.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          [class]="
                            user.isActive
                              ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                              : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                          "
                        >
                          {{ user.isActive ? 'Désactiver' : 'Activer' }}
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </app-shell>
  `,
})
export class AdminUsersComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  readonly users = signal<User[]>([]);
  readonly feedbackMsg = signal<string | null>(null);
  readonly feedbackType = signal<'success' | 'error'>('success');
  readonly pendingCount = computed(
    () => this.users().filter((u) => u.restaurateurStatus === 'pending').length
  );

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(search?: string): void {
    this.api.getUsers(search).subscribe({
      next: (res) => this.users.set(res.data || []),
      error: () => {},
    });
  }

  toggleActive(user: User): void {
    this.api.toggleUserActive(user._id).subscribe({
      next: (res) => {
        this.users.update((list) => list.map((u) => (u._id === user._id ? res.user : u)));
        this.showFeedback(res.message, 'success');
      },
      error: (err) => {
        this.showFeedback(err?.error?.message || 'Erreur lors de la mise à jour du statut.', 'error');
      },
    });
  }

  onRoleChange(user: User, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const newRole = select.value as UserRole;
    if (!newRole || newRole === user.role) return;

    this.api.updateUserRole(user._id, newRole).subscribe({
      next: (res) => {
        this.users.update((list) => list.map((u) => (u._id === user._id ? res.user : u)));
        this.showFeedback(res.message || `Rôle modifié en ${newRole}.`, 'success');
      },
      error: (err) => {
        select.value = user.role;
        this.showFeedback(err?.error?.message || 'Erreur lors du changement de rôle.', 'error');
      },
    });
  }

  reviewRequest(user: User, action: 'approve' | 'reject'): void {
    this.api.reviewRestaurateurRequest(user._id, action).subscribe({
      next: (res) => {
        this.users.update((list) => list.map((u) => (u._id === user._id ? res.user : u)));
        this.showFeedback(res.message, 'success');
      },
      error: (err) => {
        this.showFeedback(err?.error?.message || 'Erreur lors du traitement de la demande.', 'error');
      },
    });
  }

  private showFeedback(message: string, type: 'success' | 'error'): void {
    this.feedbackType.set(type);
    this.feedbackMsg.set(message);
  }
}
