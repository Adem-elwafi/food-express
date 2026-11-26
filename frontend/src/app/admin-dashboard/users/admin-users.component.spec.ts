import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AdminUsersComponent } from './admin-users.component';
import { environment } from '../../../environments/environment';

describe('AdminUsersComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUsersComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads users and toggles active state via PATCH /api/users/:id/toggle', () => {
    const fixture = TestBed.createComponent(AdminUsersComponent);
    fixture.detectChanges();

    const req = httpMock.expectOne(`${environment.apiUrl}/users`);
    req.flush({
      data: [
        {
          _id: 'u-client',
          nom: 'Ali',
          prenom: 'Ahmed',
          email: 'ahmed@foodexpress.tn',
          telephone: '22123456',
          role: 'client',
          isActive: true,
        },
      ],
    });
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.users().length).toBe(1);

    comp.toggleActive(comp.users()[0]);
    const patchReq = httpMock.expectOne(`${environment.apiUrl}/users/u-client/toggle`);
    expect(patchReq.request.method).toBe('PATCH');
    patchReq.flush({
      user: { ...comp.users()[0], isActive: false },
      message: 'Désactivé',
    });

    expect(comp.users()[0].isActive).toBe(false);
  });
});
