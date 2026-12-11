import mongoose from "mongoose";
import { MENU_TAGS } from "./dietary-tags.js";

// same limits as the menu item form on the frontend
export const MAX_NAME_LENGTH = 30;
export const MAX_DESCRIPTION_LENGTH = 100;

const MenuItemSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: [MAX_NAME_LENGTH, `Name can be at most ${MAX_NAME_LENGTH} characters`],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [
        MAX_DESCRIPTION_LENGTH,
        `Description can be at most ${MAX_DESCRIPTION_LENGTH} characters`,
      ],
    },
    price: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },
    restrictions: {
      type: [
        {
          type: String,
          enum: { values: MENU_TAGS, message: "{VALUE} is not a dietary tag" },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

MenuItemSchema.index({ restaurantId: 1, name: 1 }, { unique: true });

const MenuItem = mongoose.model("MenuItem", MenuItemSchema);

export default MenuItem;
