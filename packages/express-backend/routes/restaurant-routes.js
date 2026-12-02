import express from "express";
import restaurantController from "../controllers/restaurant-controller.js";
import requireAuth from "../middleware/require-auth.js";
import Restaurant from "../tables/restaurant.js";
import { photoLimiter } from "../middleware/rate-limit.js";
const router = express.Router();

router.get("/", restaurantController.getRestaurants);
router.get("/cuisines", restaurantController.getCuisines);
router.get("/:id", restaurantController.getRestaurantById);
router.get("/:id/google-photo", photoLimiter, async (req, res) => {  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant?.googlePlaceId) {
      return res.status(404).json({ error: "No Google Place ID for this restaurant" });
    }

    if (!process.env.GOOGLE_PLACES_API_KEY) {
      return res.status(500).json({ error: "Google Places API key is not configured" });
    }

    const placeResponse = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(restaurant.googlePlaceId)}`,
      {
        headers: {
          "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY,
          "X-Goog-FieldMask": "photos",
        },
      }
    );

    if (!placeResponse.ok) {
      return res.status(502).json({ error: "Could not get Google place details" });
    }

    const place = await placeResponse.json();
    const photo = place.photos?.[0];

    if (!photo?.name) {
      return res.status(404).json({ error: "No Google photo available" });
    }

    const photoResponse = await fetch(
      `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=600&skipHttpRedirect=true`,
      {
        headers: {
          "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY,
        },
      }
    );

    if (!photoResponse.ok) {
      return res.status(502).json({ error: "Could not get Google photo" });
    }


    const photoData = await photoResponse.json();
    res.json({
      imageUrl: photoData.photoUri,
      authorAttributions: photo.authorAttributions || [],
      googleMapsUri: photo.googleMapsUri || null,
    });
  } catch (error) {
    console.error("Google photo error:", error.message);
    res.status(500).json({ error: "Could not load restaurant photo" });
  }
});
router.post("/", requireAuth, restaurantController.createRestaurant);
router.patch("/:id", requireAuth, restaurantController.updateRestaurant);
router.delete("/:id", requireAuth, restaurantController.deleteRestaurant);

export default router;
