import React from "react";
import { beforeEach, expect, jest, test } from "@jest/globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const createMenuItem = jest.fn();

jest.unstable_mockModule("../src/api.js", () => ({ createMenuItem }));
jest.unstable_mockModule("../src/MenuItemForm.css", () => ({}));

const { default: MenuItemForm } = await import("../src/MenuItemForm.jsx");

beforeEach(() => {
  createMenuItem.mockReset();
});

test("saves a menu item with price and a tag", async () => {
  const user = userEvent.setup();
  const onItemAdded = jest.fn();
  const item = {
    name: "mashed potato",
    description: "",
    price: 12.34,
    restrictions: ["Vegan"],
  };
  const savedItem = { _id: "item1", ...item };
  createMenuItem.mockResolvedValue(savedItem);
  render(<MenuItemForm restaurantId="restaurant1" onItemAdded={onItemAdded} />);

  await user.type(screen.getByLabelText(/item name/i), item.name);
  await user.type(screen.getByLabelText(/price/i), "12.34");
  await user.click(screen.getByRole("checkbox", { name: "Vegan" }));
  await user.click(screen.getByRole("button", { name: "Add Menu Item" }));

  await waitFor(() => expect(onItemAdded).toHaveBeenCalledWith(savedItem));
  expect(createMenuItem).toHaveBeenCalledWith("restaurant1", item);

});

test("shows an error when saving fails", async () => {
    const user = userEvent.setup();
    const onItemAdded = jest.fn();
    createMenuItem.mockRejectedValue(new Error ("Could not save item"));
    render(<MenuItemForm restaurantId="restaurant1" onItemAdded={onItemAdded} />);
    await user.type(screen.getByLabelText(/item name/i), "mashed potato");
      await user.type(screen.getByLabelText(/price/i), "9.99");
  await user.click(screen.getByRole("button", { name: "Add Menu Item" }));

  expect((await screen.findByRole("alert")).textContent).toBe("Could not save item");
  expect(onItemAdded).not.toHaveBeenCalled();
});