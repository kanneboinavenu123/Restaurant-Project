import mongoose, { Schema } from 'mongoose';
import type { DietaryTag, MenuCategory } from '../../shared/types.ts';

export interface MenuItemDocument {
  _id: mongoose.Types.ObjectId;
  slug: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  dietary?: DietaryTag;
  featured?: boolean;
}

const menuItemSchema = new Schema<MenuItemDocument>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Starters', 'Main Course', 'Beverages'],
      required: true,
      index: true,
    },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, required: true, trim: true },
    dietary: {
      type: String,
      enum: ['Vegetarian', 'Gluten-Free', 'Chef Signature', 'Non-Alcoholic'],
    },
    featured: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const MenuItemModel =
  (mongoose.models.MenuItem as mongoose.Model<MenuItemDocument> | undefined) ||
  mongoose.model<MenuItemDocument>('MenuItem', menuItemSchema);
