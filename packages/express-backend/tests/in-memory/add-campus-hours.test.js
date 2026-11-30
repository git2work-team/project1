import { describe, test, expect, beforeAll, afterEach, afterAll } from "@jest/globals";
import Restaurant from "../../tables/restaurant.js";
import { updateCampusHours } from "../../add-campus-hours.js";
import { connect, clear, close } from "../helper/memory-db.js";

beforeAll(connect, 60000);
afterEach(clear);
afterAll(close);

const MARKETPLACE = "1901 Marketplace, 1 Grand Ave Bldg 19, San Luis Obispo, CA 93407";

describe("updateCampusHours", () => {
  test("without --apply it reports what it would do and changes nothing", async () => {
    await Restaurant.create({ name: "Red Radish", address: MARKETPLACE });

    const result = await updateCampusHours({ apply: false });

    expect(result.updated).toContain("Red Radish");
    const saved = await Restaurant.findOne({ name: "Red Radish" });
    expect(saved.hours).toBeUndefined();
    expect(saved.openingHours).toBeUndefined();
  });

  test("with --apply it saves the hours text and the periods", async () => {
    await Restaurant.create({ name: "Red Radish", address: MARKETPLACE });

    await updateCampusHours({ apply: true });

    const saved = await Restaurant.findOne({ name: "Red Radish" });
    expect(saved.hours.split("\n")[0]).toBe("Monday: 10:30 AM – 4:00 PM");
    expect(saved.hours).toContain("Sunday: Closed");
    expect(saved.openingHours).toContainEqual({
      open: { day: 1, hour: 10, minute: 30 },
      close: { day: 1, hour: 16, minute: 0 },
    });
  });

  test("never adds restaurants that are not in the database", async () => {
    const result = await updateCampusHours({ apply: true });

    expect(await Restaurant.countDocuments()).toBe(0);
    expect(result.notFound).toContain("Red Radish");
  });

  test("does not touch a Google restaurant with the same name", async () => {
    await Restaurant.create({
      name: "Starbucks",
      address: "570 Higuera St, San Luis Obispo, CA 93401",
      googlePlaceId: "google-starbucks",
    });

    const result = await updateCampusHours({ apply: true });

    const saved = await Restaurant.findOne({ googlePlaceId: "google-starbucks" });
    expect(saved.hours).toBeUndefined();
    expect(result.notFound).toContain("Starbucks");
  });
});
