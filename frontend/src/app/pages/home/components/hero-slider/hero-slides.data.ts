export interface IngredientData {
  id: string;
  name: string;
  image: string;
  position: { x: number; y: number };
  size: number;
  rotation: number;
  depth: number;
}

export interface HeroSlideData {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  price: string;
  liquidColor: string;
  image: string;
  cuisineFilter: string;
  ingredients: IngredientData[];
}

export const HERO_SLIDES: HeroSlideData[] = [
  {
    id: 1,
    title: 'Artisan Smash Burger',
    subtitle: 'BURGER LAB · FRAIS & GRILLÉ',
    description:
      'Double steak smashé caramélisé sur pain brioché doré, cheddar affiné fondant, tomates cerises et laitue croquante.',
    price: '18 DT',
    liquidColor: '#EE5A28',
    image: '/assets/images/hero/hero-burger.webp',
    cuisineFilter: 'Burger',
    ingredients: [
      { id: 'b-fries-fg', name: 'Frites dorées', image: '/assets/images/hero/ing-fries.webp', position: { x: 20, y: 18 }, size: 165, rotation: -14, depth: 1.75 },
      { id: 'b-tom-fg', name: 'Tomates cerises', image: '/assets/images/hero/ing-tomato.webp', position: { x: 82, y: 76 }, size: 145, rotation: 22, depth: 1.75 },
      { id: 'b-basil-mid', name: 'Basilic frais', image: '/assets/images/hero/ing-basil.webp', position: { x: 16, y: 80 }, size: 118, rotation: 34, depth: 1.0 },
      { id: 'b-chili-mid', name: 'Piment rouge', image: '/assets/images/hero/ing-chili.webp', position: { x: 80, y: 20 }, size: 112, rotation: -20, depth: 1.0 },
      { id: 'b-tom-bg', name: 'Tomates cerises', image: '/assets/images/hero/ing-tomato.webp', position: { x: 42, y: 8 }, size: 70, rotation: 15, depth: 0.3 },
    ],
  },
  {
    id: 2,
    title: 'Margherita Di Bufala',
    subtitle: 'PIZZA HOUSE · FEU DE BOIS',
    description:
      'Pâte maturée 48 heures cuite au four napolitain, sauce tomate San Marzano, mozzarella di bufala fondante et basilic frais.',
    price: '15 DT',
    liquidColor: '#EF4444',
    image: '/assets/images/hero/hero-pizza.webp',
    cuisineFilter: 'Pizza',
    ingredients: [
      { id: 'p-basil-fg', name: 'Basilic frais', image: '/assets/images/hero/ing-basil.webp', position: { x: 78, y: 16 }, size: 170, rotation: 12, depth: 1.75 },
      { id: 'p-tom-fg', name: 'Tomates cerises', image: '/assets/images/hero/ing-tomato.webp', position: { x: 16, y: 76 }, size: 145, rotation: -18, depth: 1.75 },
      { id: 'p-chili-mid', name: 'Piment rouge', image: '/assets/images/hero/ing-chili.webp', position: { x: 76, y: 80 }, size: 122, rotation: 28, depth: 1.0 },
      { id: 'p-basil-mid', name: 'Basilic frais', image: '/assets/images/hero/ing-basil.webp', position: { x: 22, y: 20 }, size: 110, rotation: -28, depth: 1.0 },
      { id: 'p-tom-bg', name: 'Tomates cerises', image: '/assets/images/hero/ing-tomato.webp', position: { x: 46, y: 90 }, size: 72, rotation: 40, depth: 0.3 },
    ],
  },
  {
    id: 3,
    title: 'Bol Harissa Grill',
    subtitle: 'DAR EL BEY · SIGNATURE',
    description:
      'Émincé de poulet grillé glacé à la harissa douce tunisienne, riz safrané parfumé, poivrons rôtis et olives méditerranéennes.',
    price: '22 DT',
    liquidColor: '#F59E0B',
    image: '/assets/images/hero/hero-tunisian.webp',
    cuisineFilter: 'Tunisien',
    ingredients: [
      { id: 't-chili-fg', name: 'Piment rouge', image: '/assets/images/hero/ing-chili.webp', position: { x: 20, y: 18 }, size: 165, rotation: -18, depth: 1.75 },
      { id: 't-basil-fg', name: 'Herbes fraîches', image: '/assets/images/hero/ing-basil.webp', position: { x: 80, y: 78 }, size: 160, rotation: 26, depth: 1.75 },
      { id: 't-tom-mid', name: 'Tomates cerises', image: '/assets/images/hero/ing-tomato.webp', position: { x: 80, y: 20 }, size: 118, rotation: 10, depth: 1.0 },
      { id: 't-fries-mid', name: 'Frites dorées', image: '/assets/images/hero/ing-fries.webp', position: { x: 18, y: 78 }, size: 118, rotation: -16, depth: 1.0 },
      { id: 't-chili-bg', name: 'Piment rouge', image: '/assets/images/hero/ing-chili.webp', position: { x: 40, y: 6 }, size: 70, rotation: 45, depth: 0.3 },
    ],
  },
  {
    id: 4,
    title: 'Tiramisu Classico',
    subtitle: 'LA DOLCE VITA · PÂTISSERIE',
    description:
      'Crème mascarpone légère, biscuits savoiardi imbibés d’espresso corsé, poudre de cacao amer pur et menthe fraîche.',
    price: '9 DT',
    liquidColor: '#C8956C',
    image: '/assets/images/hero/hero-tiramisu.webp',
    cuisineFilter: 'Desserts',
    ingredients: [
      { id: 'd-basil-fg', name: 'Feuille fraîche', image: '/assets/images/hero/ing-basil.webp', position: { x: 18, y: 18 }, size: 155, rotation: -20, depth: 1.75 },
      { id: 'd-tom-fg', name: 'Garniture rouge', image: '/assets/images/hero/ing-tomato.webp', position: { x: 80, y: 76 }, size: 140, rotation: 18, depth: 1.75 },
      { id: 'd-basil-mid', name: 'Feuille verte', image: '/assets/images/hero/ing-basil.webp', position: { x: 78, y: 20 }, size: 110, rotation: 35, depth: 1.0 },
      { id: 'd-chili-bg', name: 'Touche épicée', image: '/assets/images/hero/ing-chili.webp', position: { x: 38, y: 8 }, size: 68, rotation: -24, depth: 0.3 },
    ],
  },
];
