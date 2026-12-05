const mongoose = require('mongoose');

const dishSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Dish title is required'],
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: 10,
    maxlength: 1000
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0
  },
  slug: {
    type: String,
    trim: true,
    lowercase: true
  },
  // Optional translations; `title` / `description` stay the canonical English text.
  nameMultilingual: { fr: String, en: String, he: String },
  descriptionMultilingual: { fr: String, en: String, he: String },
  season: {
    type: String,
    enum: ['Spring', 'Summer', 'Autumn', 'Winter', 'All Year'],
    default: 'All Year'
  },
  region: {
    type: String,
    enum: ['North', 'Center', 'South', 'Jerusalem', 'Coastal', 'All Regions'],
    default: 'All Regions'
  },
  ingredients: [{ type: String, trim: true }],
  allergens: [{ type: String, trim: true }],
  isGlutenFree: { type: Boolean, default: false },
  spicyLevel: { type: Number, min: 0, max: 3, default: 0 },
  demoRating: {
    average: { type: Number, min: 0, max: 5 },
    count: { type: Number, min: 0 }
  },
  isDemoData: { type: Boolean, default: false },
  image: {
    type: String,
    default: 'https://res.cloudinary.com/demo/image/upload/v1/dish-placeholder.jpg'
  },
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  category: {
    type: String,
    enum: [
      'Appetizer', 'Main Course', 'Dessert', 'Drink', 'Side Dish',
      'Street Food', 'Starters', 'Breakfast', 'Vegetarian', 'Chef Special',
      'Grill', 'Fish', 'Vegan'
    ],
    default: 'Main Course'
  },
  isVegetarian: {
    type: Boolean,
    default: false
  },
  isVegan: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

dishSchema.index({ restaurantId: 1, isActive: 1 });
dishSchema.index({ slug: 1 }, { unique: true, sparse: true });

dishSchema.virtual('likesCount').get(function() {
  return (this.likes || []).length;
});

module.exports = mongoose.model('Dish', dishSchema);
