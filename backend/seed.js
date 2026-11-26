require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('./config/database');
const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const Category = require('./models/Category');
const Dish = require('./models/Dish');
const Order = require('./models/Order');

async function seed() {
  await connectDB(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodexpress');
  console.log('Connexion MongoDB établie pour le seed...');

  await Promise.all([
    Order.deleteMany({}),
    Dish.deleteMany({}),
    Category.deleteMany({}),
    Restaurant.deleteMany({}),
    User.deleteMany({}),
  ]);

  // 1. Utilisateurs de démonstration (mot de passe commun: Password123!)
  const client = await User.create({
    nom: 'Ali',
    prenom: 'Ahmed',
    email: 'client@foodexpress.tn',
    telephone: '22123456',
    password: 'Password123!',
    role: 'client',
    isActive: true,
  });

  const client2 = await User.create({
    nom: 'Mansouri',
    prenom: 'Salma',
    email: 'salma@foodexpress.tn',
    telephone: '23456789',
    password: 'Password123!',
    role: 'client',
    isActive: true,
  });

  const restaurateur = await User.create({
    nom: 'Ben Salah',
    prenom: 'Youssef',
    email: 'restaurateur@foodexpress.tn',
    telephone: '22456789',
    password: 'Password123!',
    role: 'restaurateur',
    isActive: true,
  });

  const admin = await User.create({
    nom: 'Souissi',
    prenom: 'Nour El Houda',
    email: 'admin@foodexpress.tn',
    telephone: '22987654',
    password: 'Password123!',
    role: 'admin',
    isActive: true,
  });

  // 2. Catégories générales de cuisine
  await Category.create([
    { nom: 'Pizza', description: 'Pizzas artisanales au feu de bois', type: 'cuisine', icon: 'pizza' },
    { nom: 'Burger', description: 'Burgers smashés et frites maison', type: 'cuisine', icon: 'burger' },
    { nom: 'Tunisien', description: 'Spécialités tunisiennes traditionnelles', type: 'cuisine', icon: 'flame' },
    { nom: 'Italien', description: 'Pâtes fraîches et antipasti', type: 'cuisine', icon: 'utensils' },
    { nom: 'Fast-Food', description: 'Sandwichs, tacos et poulet croustillant', type: 'cuisine', icon: 'zap' },
    { nom: 'Desserts', description: 'Pâtisseries fines et boissons fraîches', type: 'cuisine', icon: 'cake' },
  ]);

  // 3. 6 Restaurants Partenaires
  const [pizzaHouse, burgerLab, darElBey, pastaRoma, crispyStreet, dolceVita] =
    await Restaurant.create([
      {
        nom: 'Pizza House',
        description: 'Pizzeria napolitaine authentique cuite au feu de bois avec produits frais importés.',
        adresse: 'Avenue Habib Bourguiba, Centre-Ville Tunis',
        typeCuisine: 'Pizza',
        image: '/assets/images/restaurants/rest-pizza-house.webp',
        fraisLivraison: 5,
        horaires: '10:00 - 23:30',
        isOpen: true,
        rating: 4.9,
        owner: restaurateur._id,
      },
      {
        nom: 'Burger Lab',
        description: 'Burgers smashés bœuf maturé, pains briochés du jour et frites croustillantes.',
        adresse: 'Les Berges du Lac 2, Tunis',
        typeCuisine: 'Burger',
        image: '/assets/images/restaurants/rest-burger-lab.webp',
        fraisLivraison: 6,
        horaires: '11:00 - 00:00',
        isOpen: true,
        rating: 4.8,
        owner: restaurateur._id,
      },
      {
        nom: 'Dar El Bey',
        description: 'Cuisine tunisienne généreuse : bols grillés à la harissa, couscous royal et briks dorés.',
        adresse: 'La Marsa Plage, Tunis',
        typeCuisine: 'Tunisien',
        image: '/assets/images/restaurants/rest-dar-el-bey.webp',
        fraisLivraison: 5,
        horaires: '11:30 - 23:00',
        isOpen: true,
        rating: 4.9,
        owner: restaurateur._id,
      },
      {
        nom: 'Pasta Roma',
        description: 'Trattoria moderne proposant pâtes fraîches maison, burrata et bruschettas.',
        adresse: 'Ennasr 2, Ariana',
        typeCuisine: 'Italien',
        image: '/assets/images/restaurants/rest-pasta-roma.webp',
        fraisLivraison: 5,
        horaires: '12:00 - 23:00',
        isOpen: true,
        rating: 4.7,
        owner: restaurateur._id,
      },
      {
        nom: 'Crispy Street',
        description: 'Poulet croustillant mariné 24h, sandwichs gourmets et sauces maison.',
        adresse: 'El Menzah 6, Tunis',
        typeCuisine: 'Fast-Food',
        image: '/assets/images/restaurants/rest-crispy-street.webp',
        fraisLivraison: 4,
        horaires: '11:00 - 01:00',
        isOpen: true,
        rating: 4.6,
        owner: restaurateur._id,
      },
      {
        nom: 'La Dolce Vita',
        description: 'Pâtisserie artisanale : tiramisu maison, tartelettes aux fruits et boissons glacées.',
        adresse: 'Gammarth, Tunis',
        typeCuisine: 'Desserts',
        image: '/assets/images/restaurants/rest-dolce-vita.webp',
        fraisLivraison: 4,
        horaires: '09:00 - 21:00',
        isOpen: false,
        rating: 4.8,
        owner: restaurateur._id,
      },
    ]);

  // 4. Catégories de Menu & Plats
  const mkMenuCats = async (restId) => {
    const [entrees, plats, pizzas, sandwichs, desserts, boissons] = await Category.create([
      { nom: 'Entrées', type: 'menu', restaurant: restId },
      { nom: 'Plats principaux', type: 'menu', restaurant: restId },
      { nom: 'Pizzas', type: 'menu', restaurant: restId },
      { nom: 'Sandwichs', type: 'menu', restaurant: restId },
      { nom: 'Desserts', type: 'menu', restaurant: restId },
      { nom: 'Boissons', type: 'menu', restaurant: restId },
    ]);
    return { entrees, plats, pizzas, sandwichs, desserts, boissons };
  };

  const phCats = await mkMenuCats(pizzaHouse._id);
  const blCats = await mkMenuCats(burgerLab._id);
  const dbCats = await mkMenuCats(darElBey._id);
  const prCats = await mkMenuCats(pastaRoma._id);
  const csCats = await mkMenuCats(crispyStreet._id);
  const dvCats = await mkMenuCats(dolceVita._id);

  const phDishes = await Dish.create([
    {
      nom: 'Pizza Margherita',
      description: 'Tomate San Marzano, mozzarella di bufala fraîche et feuilles de basilic.',
      prix: 15,
      image: '/assets/images/hero/hero-pizza.webp',
      disponible: true,
      categorie: phCats.pizzas._id,
      restaurant: pizzaHouse._id,
    },
    {
      nom: 'Pizza Quatre Fromages',
      description: 'Mozzarella, gorgonzola, parmesan affiné et chèvre crémeux.',
      prix: 19,
      image: '/assets/images/restaurants/rest-pizza-house.webp',
      disponible: true,
      categorie: phCats.pizzas._id,
      restaurant: pizzaHouse._id,
    },
    {
      nom: 'Calzone Truffe (Épuisée)',
      description: 'Chausson fourré à la crème de truffe et champignons (rupture du soir).',
      prix: 24,
      image: '/assets/images/restaurants/rest-pasta-roma.webp',
      disponible: false,
      categorie: phCats.pizzas._id,
      restaurant: pizzaHouse._id,
    },
    {
      nom: 'Bruschetta Tomate Basilic',
      description: 'Pain ciabatta grillé, tomates cerises marinées à l’huile d’olive vierge.',
      prix: 8,
      image: '/assets/images/restaurants/rest-pasta-roma.webp',
      disponible: true,
      categorie: phCats.entrees._id,
      restaurant: pizzaHouse._id,
    },
    {
      nom: 'Tiramisu',
      description: 'Mascarpone onctueux, biscuits savoiardi au café espresso et cacao amer.',
      prix: 7,
      image: '/assets/images/hero/hero-tiramisu.webp',
      disponible: true,
      categorie: phCats.desserts._id,
      restaurant: pizzaHouse._id,
    },
    {
      nom: 'Coca-Cola',
      description: 'Canette 33cl servie bien fraîche.',
      prix: 3,
      image: '/assets/images/restaurants/rest-pizza-house.webp',
      disponible: true,
      categorie: phCats.boissons._id,
      restaurant: pizzaHouse._id,
    },
  ]);

  const blDishes = await Dish.create([
    {
      nom: 'Artisan Smash Burger',
      description: 'Double steak smashé, cheddar fondu, tomates fraîches et pain brioché.',
      prix: 18,
      image: '/assets/images/hero/hero-burger.webp',
      disponible: true,
      categorie: blCats.sandwichs._id,
      restaurant: burgerLab._id,
    },
    {
      nom: 'Menu Classic Burger + Frites',
      description: 'Burger brioché avec portion généreuse de frites dorées maison.',
      prix: 22,
      image: '/assets/images/restaurants/rest-burger-lab.webp',
      disponible: true,
      categorie: blCats.plats._id,
      restaurant: burgerLab._id,
    },
    {
      nom: 'Frites Croustillantes Cheddar',
      description: 'Frites maison nappées de sauce cheddar chaude.',
      prix: 8,
      image: '/assets/images/hero/ing-fries.webp',
      disponible: true,
      categorie: blCats.entrees._id,
      restaurant: burgerLab._id,
    },
    {
      nom: 'Citronnade Fraîche',
      description: 'Citrons pressés à la menthe fraîche 33cl.',
      prix: 4,
      image: '/assets/images/restaurants/rest-burger-lab.webp',
      disponible: true,
      categorie: blCats.boissons._id,
      restaurant: burgerLab._id,
    },
  ]);

  const dbDishes = await Dish.create([
    {
      nom: 'Bol Harissa Grill',
      description: 'Poulet grillé mariné à la harissa, riz safrané, poivrons rôtis et olives.',
      prix: 22,
      image: '/assets/images/hero/hero-tunisian.webp',
      disponible: true,
      categorie: dbCats.plats._id,
      restaurant: darElBey._id,
    },
    {
      nom: 'Couscous Royal Agneau',
      description: 'Semoule fine parfumée, agneau fondant et légumes de saison.',
      prix: 26,
      image: '/assets/images/restaurants/rest-dar-el-bey.webp',
      disponible: true,
      categorie: dbCats.plats._id,
      restaurant: darElBey._id,
    },
    {
      nom: 'Brik à l’Œuf & Thon',
      description: 'Feuille croustillante garnie au thon, câpres, persil et œuf coulant.',
      prix: 6,
      image: '/assets/images/restaurants/rest-dar-el-bey.webp',
      disponible: true,
      categorie: dbCats.entrees._id,
      restaurant: darElBey._id,
    },
  ]);

  await Dish.create([
    {
      nom: 'Tagliatelles Burrata & Basilic',
      description: 'Pâtes fraîches artisanales, sauce tomate cerise et burrata crémeuse.',
      prix: 23,
      image: '/assets/images/restaurants/rest-pasta-roma.webp',
      disponible: true,
      categorie: prCats.plats._id,
      restaurant: pastaRoma._id,
    },
    {
      nom: 'Pizza Diavola Piquante',
      description: 'Sauce tomate, mozzarella fior di latte, pepperoni et piment frais.',
      prix: 20,
      image: '/assets/images/hero/hero-pizza.webp',
      disponible: true,
      categorie: prCats.pizzas._id,
      restaurant: pastaRoma._id,
    },
    {
      nom: 'Tenders Crispy Box',
      description: '6 aiguillettes de poulet ultra-croustillantes et frites maison.',
      prix: 16,
      image: '/assets/images/restaurants/rest-crispy-street.webp',
      disponible: true,
      categorie: csCats.plats._id,
      restaurant: crispyStreet._id,
    },
    {
      nom: 'Club Sandwich Poulet Grillé',
      description: 'Pain toasté, poulet grillé, fromage, tomates et sauce moutarde miel.',
      prix: 14,
      image: '/assets/images/restaurants/rest-crispy-street.webp',
      disponible: true,
      categorie: csCats.sandwichs._id,
      restaurant: crispyStreet._id,
    },
    {
      nom: 'Tiramisu Classico',
      description: 'Le grand classique italien au mascarpone et café fraîchement moulu.',
      prix: 9,
      image: '/assets/images/hero/hero-tiramisu.webp',
      disponible: true,
      categorie: dvCats.desserts._id,
      restaurant: dolceVita._id,
    },
  ]);

  // 5. Commandes d'exemple multi-statuts pour alimenter les KPIs
  await Order.create([
    {
      client: client._id,
      restaurant: pizzaHouse._id,
      articles: [
        { plat: phDishes[0]._id, nom: 'Pizza Margherita', quantite: 2, prixUnitaire: 15 },
        { plat: phDishes[5]._id, nom: 'Coca-Cola', quantite: 1, prixUnitaire: 3 },
        { plat: phDishes[4]._id, nom: 'Tiramisu', quantite: 1, prixUnitaire: 7 },
      ],
      adresseLivraison: 'Avenue Habib Bourguiba, Tunis',
      sousTotal: 40,
      fraisLivraison: 5,
      total: 45,
      modePaiement: 'livraison',
      statut: 'livree',
      remarque: 'Exemple complet du cahier des charges',
    },
    {
      client: client2._id,
      restaurant: burgerLab._id,
      articles: [
        { plat: blDishes[0]._id, nom: 'Artisan Smash Burger', quantite: 2, prixUnitaire: 18 },
      ],
      adresseLivraison: 'Les Berges du Lac 1',
      sousTotal: 36,
      fraisLivraison: 6,
      total: 42,
      modePaiement: 'en_ligne',
      statut: 'en_preparation',
      remarque: 'Bien cuit',
    },
    {
      client: client._id,
      restaurant: darElBey._id,
      articles: [
        { plat: dbDishes[0]._id, nom: 'Bol Harissa Grill', quantite: 1, prixUnitaire: 22 },
      ],
      adresseLivraison: 'La Marsa',
      sousTotal: 22,
      fraisLivraison: 5,
      total: 27,
      modePaiement: 'livraison',
      statut: 'acceptee',
    },
    {
      client: client2._id,
      restaurant: pizzaHouse._id,
      articles: [
        { plat: phDishes[1]._id, nom: 'Pizza Quatre Fromages', quantite: 1, prixUnitaire: 19 },
      ],
      adresseLivraison: 'Mutuelleville, Tunis',
      sousTotal: 19,
      fraisLivraison: 5,
      total: 24,
      modePaiement: 'livraison',
      statut: 'en_attente',
    },
  ]);

  console.log('Base foodexpress peuplée avec succès !');
  console.log('Comptes démo (mot de passe : Password123!):');
  console.log(` - Client: ${client.email}`);
  console.log(` - Restaurateur: ${restaurateur.email}`);
  console.log(` - Admin: ${admin.email}`);
  await disconnectDB();
}

seed().catch((err) => {
  console.error('Erreur lors du seed:', err);
  process.exit(1);
});
