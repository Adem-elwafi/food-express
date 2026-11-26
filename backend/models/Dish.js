const mongoose = require('mongoose');

const dishSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du plat est requis'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    prix: {
      type: Number,
      required: [true, 'Le prix est requis'],
      min: [0, 'Le prix doit être positif'],
    },
    image: {
      type: String,
      default: '/assets/images/restaurants/rest-pizza-house.webp',
      trim: true,
    },
    disponible: {
      type: Boolean,
      default: true,
    },
    categorie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'La catégorie est requise'],
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Le restaurant est requis'],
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

module.exports = mongoose.model('Dish', dishSchema);
