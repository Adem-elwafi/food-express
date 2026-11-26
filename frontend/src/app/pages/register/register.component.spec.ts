import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('validates all mandatory Module 1 fields and password confirmation match', () => {
    const fixture = TestBed.createComponent(RegisterComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    expect(comp.form.invalid).toBe(true);

    comp.form.setValue({
      nom: 'Ali',
      prenom: 'Ahmed',
      email: 'ahmed@gmail.com',
      telephone: '22123456',
      password: 'Password123!',
      confirmation: 'Mismatch123!',
    });
    expect(comp.form.errors?.['mismatch']).toBe(true);

    comp.form.patchValue({ confirmation: 'Password123!' });
    expect(comp.form.valid).toBe(true);
  });
});
