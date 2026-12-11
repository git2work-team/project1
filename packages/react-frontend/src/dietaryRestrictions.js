// Dietary tags for menu items and the dietary restrictions a person can pick in settings.
// The backend has the same lists (express-backend/tables/dietary-tags.js).

// Always shown in this order, whatever order they were checked in
export const MENU_TAGS = ["Vegetarian", "Vegan", "Gluten-Free", "Nut-Free", "Spicy"];

// Spicy is only a tag on a menu item. It is never a restriction.
export const USER_RESTRICTIONS = MENU_TAGS.filter((tag) => tag !== "Spicy");

// same limits as the backend (tables/menu-item.js)
export const MAX_NAME_LENGTH = 30;
export const MAX_DESCRIPTION_LENGTH = 100;

// The item's tags in the fixed order, ignoring anything that is not a known tag
export function sortTags(tags) {
  return MENU_TAGS.filter((tag) => (tags || []).includes(tag));
}

// True if the person can eat this item. The item has to carry every restriction the person
// picked. The one exception is that Vegan food is also vegetarian. Spicy never hides an item,
// and a person with no restrictions can eat everything.
export function itemMatchesUser(item, userRestrictions) {
  const tags = item.restrictions || [];
  return (userRestrictions || [])
    .filter((restriction) => USER_RESTRICTIONS.includes(restriction))
    .every((restriction) => {
      if (tags.includes(restriction)) {
        return true;
      }
      return restriction === "Vegetarian" && tags.includes("Vegan");
    });
}
