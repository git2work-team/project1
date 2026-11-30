import { describe, test, expect } from "@jest/globals";
import { CAMPUS_HOURS, parseRanges, toOpeningHours, toHoursText } from "../campus-hours.js";

describe("parseRanges", () => {
  test("reads one or more ranges", () => {
    expect(parseRanges("11:00-14:00, 17:30-20:00")).toEqual([
      { open: { hour: 11, minute: 0 }, close: { hour: 14, minute: 0 } },
      { open: { hour: 17, minute: 30 }, close: { hour: 20, minute: 0 } },
    ]);
  });

  test("an empty day means closed", () => {
    expect(parseRanges("")).toEqual([]);
  });

  test("throws on a time that is not real", () => {
    expect(() => parseRanges("25:00-26:00")).toThrow();
  });
});

describe("toOpeningHours", () => {
  test("makes one period per range, with day 0 as Sunday", () => {
    const days = ["", "07:00-15:00", "", "", "", "", ""];
    expect(toOpeningHours(days)).toEqual([
      { open: { day: 1, hour: 7, minute: 0 }, close: { day: 1, hour: 15, minute: 0 } },
    ]);
  });

  test("a place that closes after midnight closes on the next day", () => {
    const days = ["", "", "", "", "", "", "07:00-02:00"];
    // Saturday 7am to Sunday 2am wraps around to day 0
    expect(toOpeningHours(days)).toEqual([
      { open: { day: 6, hour: 7, minute: 0 }, close: { day: 0, hour: 2, minute: 0 } },
    ]);
  });
});

describe("toHoursText", () => {
  test("lists Monday first, shows closed days, and uses AM and PM", () => {
    const days = ["", "11:00-14:00, 17:00-20:00", "", "", "", "", "00:00-12:30"];
    expect(toHoursText(days)).toBe(
      [
        "Monday: 11:00 AM – 2:00 PM, 5:00 PM – 8:00 PM",
        "Tuesday: Closed",
        "Wednesday: Closed",
        "Thursday: Closed",
        "Friday: Closed",
        "Saturday: 12:00 AM – 12:30 PM",
        "Sunday: Closed",
      ].join("\n")
    );
  });
});

describe("CAMPUS_HOURS data", () => {
  test("every place has 7 days and every day parses", () => {
    for (const place of CAMPUS_HOURS) {
      expect(place.days).toHaveLength(7);
      expect(() => toOpeningHours(place.days)).not.toThrow();
    }
  });

  test("no place is listed twice (Health Shack is told apart by address)", () => {
    const keys = CAMPUS_HOURS.map((place) => `${place.name}|${place.address || ""}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
