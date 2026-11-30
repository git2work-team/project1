// Saves the hours from campus-hours.js onto the campus restaurants that are already in the database.
// It only updates restaurants that exist. It never adds or deletes any.
//
// Look first (changes nothing):  node --env-file=.env add-campus-hours.js
// Then save the hours:           node --env-file=.env add-campus-hours.js --apply
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import connectDB from "./db.js";
import Restaurant from "./tables/restaurant.js";
import { CAMPUS_HOURS, toOpeningHours, toHoursText } from "./campus-hours.js";

// Returns { updated, notFound, tooMany } as lists of names, so we can see what happened
export async function updateCampusHours({ apply }) {
  const result = { updated: [], notFound: [], tooMany: [] };

  for (const place of CAMPUS_HOURS) {
    // campus places were added by hand, so they have no Google id
    const filter = { name: place.name, googlePlaceId: { $exists: false } };
    if (place.address) {
      filter.address = place.address;
    }

    const matches = await Restaurant.find(filter).select("_id");
    if (matches.length === 0) {
      result.notFound.push(place.name);
      continue;
    }
    // e.g. two Health Shacks with no address to tell them apart: skip instead of guessing
    if (matches.length > 1) {
      result.tooMany.push(place.name);
      continue;
    }

    if (apply) {
      await Restaurant.updateOne(
        { _id: matches[0]._id },
        { $set: { openingHours: toOpeningHours(place.days), hours: toHoursText(place.days) } }
      );
    }
    result.updated.push(place.name);
  }

  return result;
}

async function main() {
  const apply = process.argv.includes("--apply");
  await connectDB();
  mongoose.set("debug", false);

  const result = await updateCampusHours({ apply });

  const verb = apply ? "Updated" : "Would update (run again with --apply to save)";
  console.log(`${verb}: ${result.updated.length}`);
  console.log(result.updated.join(", "));
  if (result.notFound.length > 0) {
    console.log(`Not found in the database: ${result.notFound.join(", ")}`);
  }
  if (result.tooMany.length > 0) {
    console.log(`Skipped, more than one match: ${result.tooMany.join(", ")}`);
  }
}

// Only run when started with node, not when a test imports this file
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main()
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}
