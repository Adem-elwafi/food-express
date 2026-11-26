import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { NavbarComponent } from './navbar.component';
import { CartService } from '../../core/services/cart.service';

describe('NavbarComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('displays live cart badge count and toggles drawer state', () => {
    const cart = TestBed.inject(CartService);
    cart.addItem(
      {
        _id: 'd1',
        nom: 'Pizza Margherita',
        description: 'Test',
        prix: 15,
        image: '',
        disponible: true,
        categorie: 'c1',
        restaurant: 'r1',
      },
      { _id: 'r1', nom: 'Pizza House', fraisLivraison: 5 },
      2
    );

    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('2');

    fixture.componentInstance.openDrawer();
    fixture.detectChanges();
    expect(fixture.componentInstance.isDrawerOpen()).toBe(true);

    fixture.componentInstance.closeDrawer();
    expect(fixture.componentInstance.isDrawerOpen()).toBe(false);
  });
});
