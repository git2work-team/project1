import SavedRestaurant from "../tables/saved-restaurant.js";
import Restaurant from "../tables/restaurant.js";
import Review from "../tables/review.js";
import ReviewPhoto from "../tables/review-photo.js";
import User from "../tables/user.js";

// The photo shown for a restaurant is the oldest photo on any of its reviews, the same
// one the Browse cards use. Returns null if nobody has added a photo yet.
async function getFirstReviewPhotoUrl(restaurantId) {
  const reviewIds = await Review.distinct("_id", { restaurantId });
  if (reviewIds.length === 0) {
    return null;
  }
  const photo = await ReviewPhoto.findOne({ reviewId: { $in: reviewIds } }).sort({
    uploadedAt: 1,
    _id: 1,
  });
  return photo ? photo.imageUrl : null;
}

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

  // restaurantId is null when the restaurant was deleted, so there is nothing to add a photo to
  const savedWithPhotos = [];
  for (const saved of savedRestaurants) {
    const entry = saved.toJSON();
    if (entry.restaurantId) {
      entry.restaurantId.reviewPhotoUrl = await getFirstReviewPhotoUrl(entry.restaurantId._id);
    }
    savedWithPhotos.push(entry);
  }
  res.json(savedWithPhotos);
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
