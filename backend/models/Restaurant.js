const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du restaurant est requis'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'La description est requise'],
      trim: true,
    },
    adresse: {
      type: String,
      required: [true, "L'adresse est requise"],
      trim: true,
    },
    typeCuisine: {
      type: String,
      required: [true, 'Le type de cuisine est requis'],
      trim: true,
    },
    image: {
      type: String,
      default: '/assets/images/restaurants/rest-pizza-house.webp',
      trim: true,
    },
    fraisLivraison: {
      type: Number,
      required: [true, 'Les frais de livraison sont requis'],
      min: [0, 'Les frais de livraison doivent être positifs'],
      default: 5,
    },
    horaires: {
      type: String,
      required: [true, 'Les horaires sont requis'],
      default: '10:00 - 23:00',
      trim: true,
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    isValidated: {
      type: Boolean,
      default: true,
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.7,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le propriétaire restaurateur est requis'],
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

module.exports = mongoose.model('Restaurant', restaurantSchema);
