import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { CheckoutComponent } from './checkout.component';
import { CartService } from '../../core/services/cart.service';
import { environment } from '../../../environments/environment';

describe('CheckoutComponent', () => {
  let httpMock: HttpTestingController;
  let cart: CartService;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CheckoutComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    cart = TestBed.inject(CartService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('submits order to POST /api/orders, clears cart, and navigates to /my-orders', () => {
    cart.addItem(
      {
        _id: 'd1',
        nom: 'Pizza Margherita',
        description: 'Tomate',
        prix: 15,
        image: '',
        disponible: true,
        categorie: 'c1',
        restaurant: 'r1',
      },
      { _id: 'r1', nom: 'Pizza House', fraisLivraison: 5 },
      2
    );

    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(CheckoutComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.form.patchValue({
      adresseLivraison: 'Avenue Habib Bourguiba',
      remarque: 'Sans oignons',
      modePaiement: 'livraison',
    });
    comp.confirmOrder();

    const req = httpMock.expectOne(`${environment.apiUrl}/orders`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.articles).toEqual([{ plat: 'd1', quantite: 2 }]);
    req.flush({ order: { _id: 'ord-1' }, message: 'OK' });

    expect(cart.items().length).toBe(0);
    expect(navSpy).toHaveBeenCalledWith(['/my-orders'], { queryParams: { created: '1' } });
  });
});
