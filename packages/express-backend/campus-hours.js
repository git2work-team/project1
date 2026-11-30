// Regular hours for the campus places that were added by hand in seed-restaurants.js.
// Source: Cal Poly Campus Dining, https://dineoncampus.com/calpoly/hours-of-operation,
// week of Nov 29, 2026 (a normal fall week). Hours change during breaks and summer.
//
// Each day is a string of 24-hour ranges like "07:00-15:00" or "11:00-14:00, 17:00-20:00".
// An empty string means closed that day. A close time earlier than the open time
// (like "07:00-02:00") means the place closes after midnight.

// Order of the days in week(): Sunday first, the same as Google (day 0 is Sunday)
function week(sun, mon, tue, wed, thu, fri, sat) {
  return [sun, mon, tue, wed, thu, fri, sat];
}

const MON_THU_FRI = (monThu, fri) => [monThu, monThu, monThu, monThu, fri];

export const CAMPUS_HOURS = [
  // 1901 Marketplace
  {
    name: "Red Radish",
    days: week("", ...MON_THU_FRI("10:30-16:00", "10:30-15:00"), "11:00-16:00"),
  },
  {
    name: "1901 Kitchen",
    days: week("", ...MON_THU_FRI("11:00-14:00, 16:00-19:00", "11:00-14:00"), ""),
  },
  { name: "Kai Poke", days: week("", ...MON_THU_FRI("10:30-16:00", "10:30-15:00"), "") },
  { name: "Julian's", days: week("", ...MON_THU_FRI("07:00-15:00", "07:00-14:00"), "") },
  { name: "Poly Choice", days: week("", ...MON_THU_FRI("10:30-16:30", "10:30-14:00"), "") },
  { name: "Pom & Honey", days: week("", ...MON_THU_FRI("10:30-16:30", "10:30-14:00"), "") },
  {
    name: "Chick-fil-A",
    days: week("", ...MON_THU_FRI("07:00-21:00", "07:00-21:00"), "11:00-21:00"),
  },
  {
    name: "Panda Express",
    days: week("11:00-19:00", ...MON_THU_FRI("10:30-21:00", "10:30-21:00"), ""),
  },

  // Vista Grande (Chef's Table is not on the Campus Dining hours page, so it has no hours here)
  {
    name: "The Deli at Market Grand Ave",
    days: week("08:00-18:00", ...MON_THU_FRI("07:00-19:00", "07:00-18:00"), "08:00-18:00"),
  },
  {
    name: "Balance Café",
    days: week(
      "13:30-21:00",
      ...MON_THU_FRI(
        "07:00-10:30, 11:00-16:00, 17:00-22:00",
        "07:00-10:30, 11:00-16:00, 17:00-21:00"
      ),
      "09:00-13:00, 13:30-16:00, 17:00-21:00"
    ),
  },
  {
    name: "Brunch",
    days: week(
      "09:00-14:00, 17:00-21:00",
      ...MON_THU_FRI("07:00-12:00, 17:00-21:00", "07:00-12:00, 17:00-21:00"),
      "09:00-14:00, 17:00-21:00"
    ),
  },
  {
    name: "Hearth",
    days: week("17:00-21:00", ...MON_THU_FRI("10:30-22:00", "10:30-21:00"), "11:00-21:00"),
  },
  { name: "Jamba", days: week("", ...MON_THU_FRI("07:00-19:00", "07:00-17:00"), "09:00-17:00") },
  {
    name: "Mingle + Nosh",
    days: week("17:00-21:00", ...MON_THU_FRI("10:30-22:00", "10:30-17:00"), "11:00-21:00"),
  },
  {
    name: "Streats",
    days: week(
      "17:00-21:00",
      ...MON_THU_FRI("10:30-14:00, 17:00-21:00", "10:30-14:00, 17:00-21:00"),
      "11:00-21:00"
    ),
  },
  { name: "Sweet Bar", days: week("", ...MON_THU_FRI("17:00-21:00", ""), "") },
  { name: "Vista Grande Express", days: week("", ...MON_THU_FRI("09:00-13:00", ""), "") },

  // Kennedy Library neighborhood ("Subway at Kennedy Library" on the Campus Dining page)
  {
    name: "Subway",
    days: week("10:00-02:00", ...MON_THU_FRI("07:00-02:00", "07:00-02:00"), "07:00-02:00"),
  },
  {
    name: "Wednesday BBQ (at Campus Market Grill)",
    days: week("", "", "", "11:00-16:00", "", "", ""),
  },
  { name: "Campus Market", days: week("", ...MON_THU_FRI("07:30-16:30", "07:30-16:00"), "") },
  {
    name: "Health Shack",
    address: "1 Grand Ave Bldg 24, San Luis Obispo, CA 93405",
    days: week("", ...MON_THU_FRI("09:00-15:00", "09:00-15:00"), ""),
  },
  { name: "Sequel", days: week("", ...MON_THU_FRI("10:00-18:00", "10:00-16:00"), "") },

  // University Union and yakʔitʸutʸu
  {
    name: "Shake Smart",
    days: week("", ...MON_THU_FRI("07:00-22:00", "07:00-22:00"), "09:00-21:00"),
  },
  {
    name: "Starbucks",
    days: week("09:00-17:30", ...MON_THU_FRI("06:30-21:00", "06:30-20:00"), "08:00-17:30"),
  },
  {
    name: "Scout's Coffee",
    days: week("", ...MON_THU_FRI("06:30-16:00", "06:30-15:00"), "07:30-15:00"),
  },

  // Food trucks at Mott Lawn (lunch) and PAC Circle (dinner)
  { name: "G. Brothers Taqueria", days: week("", ...MON_THU_FRI("11:00-14:00", ""), "") },
  {
    // the second Health Shack in the seed is the truck ("Health Shack Truck" on the Campus Dining page)
    name: "Health Shack",
    address:
      "1 Grand Avenue, Building 34B San Luis Obispo, CA 93405, Located inside Kennedy Library Neighborhood",
    days: week("", ...MON_THU_FRI("11:00-14:00", ""), ""),
  },
  {
    name: "Plant Ivy",
    days: week(
      "",
      "11:00-14:00, 17:00-20:00",
      "11:00-14:00, 17:00-20:00",
      "11:00-14:00, 17:00-20:00",
      "11:00-14:00",
      "",
      ""
    ),
  },
  {
    name: "What's Cookin' Kosher",
    days: week("", ...MON_THU_FRI("11:00-14:00, 17:00-20:00", "11:00-13:00"), ""),
  },
  {
    name: "Jewel of India",
    days: week("", "17:00-20:00", "17:00-20:00", "17:00-20:00", "", "", ""),
  },

  // Poly Canyon Village
  {
    name: "Einstein Bros. Bagels",
    days: week("09:00-15:00", ...MON_THU_FRI("07:00-15:00", "07:00-15:00"), "09:00-15:00"),
  },
  {
    name: "Hilltop",
    days: week("09:00-17:00", ...MON_THU_FRI("07:00-19:00", "07:00-17:00"), "09:00-17:00"),
  },
  {
    name: "Taco Bell",
    days: week("16:00-21:00", ...MON_THU_FRI("16:00-23:00", "16:00-23:00"), "16:00-21:00"),
  },
];

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// "11:00-14:00, 17:00-20:00" -> [{ open: { hour: 11, minute: 0 }, close: { hour: 14, minute: 0 } }, ...]
export function parseRanges(text) {
  if (!text) {
    return [];
  }
  return text.split(",").map((range) => {
    const [open, close] = range.trim().split("-");
    return { open: parseTime(open), close: parseTime(close) };
  });
}

function parseTime(text) {
  const [hour, minute] = text.split(":").map(Number);
  if (!(hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59)) {
    throw new Error(`Bad time "${text}"`);
  }
  return { hour, minute };
}

// Weekly periods in the same shape Google gives us, for the Open now badge
export function toOpeningHours(days) {
  const periods = [];
  days.forEach((text, day) => {
    for (const { open, close } of parseRanges(text)) {
      const closesNextDay = close.hour * 60 + close.minute <= open.hour * 60 + open.minute;
      periods.push({
        open: { day, ...open },
        close: { day: closesNextDay ? (day + 1) % 7 : day, ...close },
      });
    }
  });
  return periods;
}

// 17:00 -> "5:00 PM", 0:00 -> "12:00 AM"
function formatTime({ hour, minute }) {
  const suffix = hour < 12 ? "AM" : "PM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

// Readable text like Google's: "Monday: 7:00 AM – 3:00 PM", one line per day, Monday first
export function toHoursText(days) {
  const mondayFirst = [1, 2, 3, 4, 5, 6, 0];
  return mondayFirst
    .map((day) => {
      const ranges = parseRanges(days[day]);
      if (ranges.length === 0) {
        return `${DAY_NAMES[day]}: Closed`;
      }
      const times = ranges
        .map(({ open, close }) => `${formatTime(open)} – ${formatTime(close)}`)
        .join(", ");
      return `${DAY_NAMES[day]}: ${times}`;
    })
    .join("\n");
}
