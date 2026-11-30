import SavedRestaurant from "../tables/saved-restaurant.js";
import Restaurant from "../tables/restaurant.js";
import User from "../tables/user.js";

async function getSavedRestaurants(req, res) {
  const { userId } = req.params;
  if (userId !== req.user.id) {
    return res.status(403).json({ error: "You can only access your own saved restaurants" });
  }

  const userExists = await User.exists({ _id: userId });
  if (!userExists) {
    return res.status(404).json({ error: "User not found" });
  }

  const savedRestaurants = await SavedRestaurant.find({ userId })
    .populate("restaurantId")
    .sort({ savedAt: -1 });
  res.json(savedRestaurants);
}

async function saveRestaurant(req, res) {
  const { userId } = req.params;
  if (userId !== req.user.id) {
    return res.status(403).json({ error: "You can only access your own saved restaurants" });
  }
  const { restaurantId } = req.body;

  const userExists = await User.exists({ _id: userId });
  if (!userExists) {
    return res.status(404).json({ error: "User not found" });
  }

  const restaurantExists = await Restaurant.exists({ _id: restaurantId });
  if (!restaurantExists) {
    return res.status(404).json({ error: "Restaurant not found" });
  }

  const savedRestaurant = await SavedRestaurant.create({ userId, restaurantId });
  res.status(201).json(savedRestaurant);
}

async function unsaveRestaurant(req, res) {
  const { userId, restaurantId } = req.params;
  if (userId !== req.user.id) {
    return res.status(403).json({ error: "You can only access your own saved restaurants" });
  }

  const savedRestaurant = await SavedRestaurant.findOneAndDelete({ userId, restaurantId });
  if (!savedRestaurant) {
    return res.status(404).json({ error: "Saved restaurant not found" });
  }
  res.status(204).end();
}

async function updateTried(req, res) {
  const { userId, restaurantId } = req.params;
  if (userId !== req.user.id) {
    return res.status(403).json({ error: "You can only change your own saved restaurants" });
  }
  const tried = req.body?.tried;
  if (typeof tried !== "boolean") {
    return res.status(400).json({ error: "tried must be Boolean" });
  }
  const savedRestaurant = await SavedRestaurant.findOneAndUpdate(
    { userId, restaurantId },
    { $set: { tried } },
    {returnDocument: "after"}
  );
  if (!savedRestaurant) {
    return res.status(404).json({error: "Saved restaurant not found"})
  }
  res.json({tried: savedRestaurant.tried});
}

export default {
  getSavedRestaurants,
  saveRestaurant,
  unsaveRestaurant,
  updateTried,
};
