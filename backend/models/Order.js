const mongoose = require('mongoose');

const orderArticleSchema = new mongoose.Schema(
  {
    plat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dish',
      required: true,
    },
    nom: {
      type: String,
      required: true,
      trim: true,
    },
    quantite: {
      type: Number,
      required: true,
      min: [1, 'La quantité doit être au moins 1'],
    },
    prixUnitaire: {
      type: Number,
      required: true,
      min: [0, 'Le prix unitaire doit être positif'],
    },
  },
  { _id: false }
);

const ORDER_STATUSES = [
  'en_attente',
  'acceptee',
  'en_preparation',
  'en_livraison',
  'livree',
  'annulee',
];

const orderSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le client est requis'],
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Le restaurant est requis'],
    },
    articles: {
      type: [orderArticleSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'Une commande doit contenir au moins un article',
      },
    },
    adresseLivraison: {
      type: String,
      required: [true, "L'adresse de livraison est requise"],
      trim: true,
    },
    sousTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    fraisLivraison: {
      type: Number,
      required: true,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    modePaiement: {
      type: String,
      enum: ['livraison', 'en_ligne'],
      default: 'livraison',
    },
    statut: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'en_attente',
    },
    remarque: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

orderSchema.statics.STATUSES = ORDER_STATUSES;

module.exports = mongoose.model('Order', orderSchema);
