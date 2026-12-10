// The tags a menu item can have. Spicy is only a tag, it is never a restriction.
export const MENU_TAGS = ["Vegetarian", "Vegan", "Gluten-Free", "Nut-Free", "Spicy"];

// What a person can pick in their settings (everything except Spicy)
export const USER_RESTRICTIONS = MENU_TAGS.filter((tag) => tag !== "Spicy");
