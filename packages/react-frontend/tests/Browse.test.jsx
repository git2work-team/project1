import React from "react";
import { jest, test, expect, beforeEach } from "@jest/globals";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom";

const getRestaurants = jest.fn();
const getCuisines = jest.fn();

jest.unstable_mockModule("../src/api.js", () => ({
  getRestaurants,
  getCuisines,
}));

jest.unstable_mockModule("../src/RestaurantCard.jsx", () => ({
  default: function MockRestaurantCard({ restaurant, onClick }) {
    return (
      <div data-testid="restaurant-card" onClick={onClick}>
        <span>{restaurant.name}</span>
        <span>Rating: {restaurant.rating ?? 0}</span>
        <span>Reviews: {restaurant.reviewsNumber ?? 0}</span>
      </div>
    );
  },
}));

const { default: Browse } = await import("../src/Browse.jsx");

function BrowseWithFilters({ initialSearch = "", openRestaurant }) {
  const [filters, setFilters] = React.useState({
    searchTerm: initialSearch,
    selectedCuisines: [],
    sortBy: "",
  });

  return (
    <Browse
      {...filters}
      openRestaurant={openRestaurant}
      onFiltersChange={setFilters}
    />
  );
}

const mockRestaurants = [
  {
    _id: "r1",
    name: "Zesty Taco",
    rating: 4.2,
    reviewsNumber: 120,
    cuisine: "mexican_food",
  },
  {
    _id: "r2",
    name: "Alpha Pizza",
    rating: 4.9,
    reviewsNumber: 45,
    cuisine: "pizza",
  },
  {
    _id: "r3",
    name: "Midtown Grill",
    rating: 4.6,
    reviewsNumber: 300,
    cuisine: "american_bbq",
  },
];

const mockCuisines = ["mexican_food", "pizza", "american_bbq", "", "   "];

beforeEach(() => {
  jest.clearAllMocks();
  getCuisines.mockResolvedValue(mockCuisines);
  getRestaurants.mockResolvedValue(mockRestaurants);
});

test("renders heading, shows loading state, displays restaurants, and calls openRestaurant on click", async () => {
  const openRestaurant = jest.fn();
  render(<BrowseWithFilters openRestaurant={openRestaurant} />);

  expect(
    screen.getByRole("heading", { name: "Browse Restaurants" })
  ).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Loading restaurants...");

  expect(await screen.findByText("Zesty Taco")).toBeInTheDocument();
  expect(screen.getByText("Alpha Pizza")).toBeInTheDocument();
  expect(screen.getByText("Midtown Grill")).toBeInTheDocument();

  fireEvent.click(screen.getByText("Alpha Pizza"));
  expect(openRestaurant).toHaveBeenCalledWith(mockRestaurants[1]);
});

test("uses initialSearch and debounces search input by 250ms", async () => {
  jest.useFakeTimers();
  render(<BrowseWithFilters initialSearch="Taco" openRestaurant={() => {}} />);

  const searchInput = screen.getByPlaceholderText(
    "Search by name, address, description..."
  );
  expect(searchInput).toHaveValue("Taco");

  act(() => {
    jest.advanceTimersByTime(250);
  });

  await waitFor(() => {
    expect(getRestaurants).toHaveBeenLastCalledWith({
      search: "Taco",
      cuisine: [],
    });
  });

  fireEvent.change(searchInput, { target: { value: "Pizza" } });
  expect(screen.getByRole("status")).toHaveTextContent("Loading restaurants...");

  act(() => {
    jest.advanceTimersByTime(250);
  });

  await waitFor(() => {
    expect(getRestaurants).toHaveBeenLastCalledWith({
      search: "Pizza",
      cuisine: [],
    });
  });

  jest.useRealTimers();
});

test("toggles cuisine dropdown, formats labels, selects cuisines, and closes on outside click", async () => {
  jest.useFakeTimers();
  render(<BrowseWithFilters openRestaurant={() => {}} />);

  await screen.findByText("Zesty Taco");

  const dropdownBtn = screen.getByRole("button", { name: /Cuisines/i });
  fireEvent.click(dropdownBtn);

  const pizzaBtn = await screen.findByRole("button", { name: /Pizza/i });
  const mexicanBtn = screen.getByRole("button", { name: /Mexican Food/i });

  fireEvent.click(pizzaBtn);
  expect(pizzaBtn).toHaveTextContent("Pizza ✓");
  expect(dropdownBtn).toHaveTextContent("Cuisines (1)");

  fireEvent.click(mexicanBtn);
  expect(mexicanBtn).toHaveTextContent("Mexican Food ✓");
  expect(dropdownBtn).toHaveTextContent("Cuisines (2)");

  act(() => {
    jest.advanceTimersByTime(250);
  });

  await waitFor(() => {
    expect(getRestaurants).toHaveBeenLastCalledWith({
      search: "",
      cuisine: ["pizza", "mexican_food"],
    });
  });

  fireEvent.mouseDown(document.body);
  expect(
    screen.queryByRole("button", { name: /Mexican Food/i })
  ).not.toBeInTheDocument();

  jest.useRealTimers();
});

test("sorts restaurants by highest rated, most reviewed, and alphabetical", async () => {
  render(<BrowseWithFilters openRestaurant={() => {}} />);
  await screen.findByText("Zesty Taco");

  const sortSelect = screen.getByDisplayValue("Sort By: Default");

  fireEvent.change(sortSelect, { target: { value: "highestRated" } });
  let cards = screen.getAllByTestId("restaurant-card");
  expect(cards[0]).toHaveTextContent("Alpha Pizza");

  fireEvent.change(sortSelect, { target: { value: "mostReviewed" } });
  cards = screen.getAllByTestId("restaurant-card");
  expect(cards[0]).toHaveTextContent("Midtown Grill");

  fireEvent.change(sortSelect, { target: { value: "az" } });
  cards = screen.getAllByTestId("restaurant-card");
  expect(cards[0]).toHaveTextContent("Alpha Pizza");
});

test("Clear Filters resets search, cuisines, and sort", async () => {
  jest.useFakeTimers();
  render(<BrowseWithFilters initialSearch="Grill" openRestaurant={() => {}} />);

  await screen.findByText("Zesty Taco");

  const searchInput = screen.getByPlaceholderText(
    "Search by name, address, description..."
  );
  const sortSelect = screen.getByDisplayValue("Sort By: Default");

  fireEvent.change(sortSelect, { target: { value: "az" } });
  fireEvent.click(screen.getByRole("button", { name: /Cuisines/i }));
  fireEvent.click(await screen.findByRole("button", { name: /American Bbq/i }));
  expect(
    screen.getByRole("button", { name: /Cuisines \(1\)/i })
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Clear Filters/i }));

  expect(searchInput).toHaveValue("");
  expect(sortSelect).toHaveValue("");
  expect(
    screen.queryByRole("button", { name: /Cuisines \(1\)/i })
  ).not.toBeInTheDocument();

  act(() => {
    jest.advanceTimersByTime(250);
  });

  await waitFor(() => {
    expect(getRestaurants).toHaveBeenLastCalledWith({
      search: "",
      cuisine: [],
    });
  });

  jest.useRealTimers();
});
test("shows empty message and error alerts when requests fail or return empty", async () => {
  jest.useFakeTimers();
  getCuisines.mockRejectedValueOnce(new Error("Cuisine error"));
  getRestaurants.mockResolvedValueOnce([]);

  render(<BrowseWithFilters openRestaurant={() => {}} />);

  act(() => {
    jest.advanceTimersByTime(250);
  });

  await waitFor(() => {
    expect(screen.getByRole("status")).toHaveTextContent(
      "No restaurants match your filters."
    );
  });

  fireEvent.click(screen.getByRole("button", { name: /Cuisines/i }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not load cuisine filters."
  );

  getRestaurants.mockRejectedValueOnce(new Error("Restaurant error"));
  fireEvent.change(
    screen.getByPlaceholderText("Search by name, address, description..."),
    { target: { value: "fail" } }
  );

  act(() => {
    jest.advanceTimersByTime(250);
  });

  await waitFor(() => {
    expect(
      screen.getByText("Could not load restaurants. Try refreshing the page.")
    ).toBeInTheDocument();
  });

  jest.useRealTimers();
});