import MenuItem from "../tables/menu-item.js";
import Restaurant from "../tables/restaurant.js";

// The first validation message, like "Name can be at most 30 characters"
function firstValidationMessage(error) {
  const first = Object.values(error.errors || {})[0];
  return first ? first.message : "Invalid menu item";
}

async function getMenuItemsByRestaurant(req, res) {
  const { restaurantId } = req.params;

  const restaurantExists = await Restaurant.exists({ _id: restaurantId });
  if (!restaurantExists) {
    return res.status(404).json({ error: "Restaurant not found " });
  }

  const menuItems = await MenuItem.find({ restaurantId }).sort({ name: 1 });
  res.json(menuItems);
}

async function createMenuItem(req, res) {
  const { restaurantId } = req.params;

  const restaurantExists = await Restaurant.exists({ _id: restaurantId });
  if (!restaurantExists) {
    return res.status(404).json({ error: "Restaurant not found " });
  }

  try {
    const menuItem = await MenuItem.create({ ...req.body, restaurantId });
    res.status(201).json(menuItem);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: firstValidationMessage(error) });
    }
    throw error;
  }
}

async function updateMenuItem(req, res) {
  delete req.body.restaurantId;

  let menuItem;
  try {
    menuItem = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: firstValidationMessage(error) });
    }
    throw error;
  }
  if (!menuItem) {
    return res.status(404).json({ error: "Menu item not found" });
  }
  res.json(menuItem);
}

async function deleteMenuItem(req, res) {
  const menuItem = await MenuItem.findByIdAndDelete(req.params.id);
  if (!menuItem) {
    return res.status(404).json({ error: "Menu item not found" });
  }
  res.status(204).end();
}

export default {
  getMenuItemsByRestaurant,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
