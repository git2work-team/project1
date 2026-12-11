import mongoose from "mongoose";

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
      maxlength: [100, "Item name must be 100 characters or fewer."],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description must be 500 characters or fewer."],
    },
    price: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },
    restrictions: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

MenuItemSchema.index({ restaurantId: 1, name: 1 }, { unique: true });

const MenuItem = mongoose.model("MenuItem", MenuItemSchema);

export default MenuItem;
