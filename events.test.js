import assert from "node:assert/strict";
import { test } from "node:test";
import { validateNewEvent } from "./events.js";

function validEvent(eventDate) {
  return {
    title: "Campus cleanup",
    description: "Join students for a campus cleanup.",
    eventType: "Cleanup",
    imageUrl: "https://example.com/event.jpg",
    location: "Central Auditorium",
    eventDate,
  };
}

test("rejects past and current event dates", () => {
  const today = new Date().toISOString().slice(0, 10);
  const pastDate = "2000-01-01";

  assert.equal(validateNewEvent(validEvent(today)).error, "Event date must be in the future.");
  assert.equal(
    validateNewEvent(validEvent(pastDate)).error,
    "Event date must be in the future.",
  );
});

test("accepts a future date and rejects invalid dates", () => {
  const futureDate = new Date();
  futureDate.setUTCDate(futureDate.getUTCDate() + 2);

  assert.equal(
    validateNewEvent(validEvent(futureDate.toISOString().slice(0, 10))).data
      .eventDate,
    futureDate.toISOString().slice(0, 10),
  );
  assert.equal(
    validateNewEvent(validEvent("2026-02-31")).error,
    "Please provide a valid event date.",
  );
});

test("rejects unapproved event types and non-HTTP image URLs", () => {
  assert.equal(
    validateNewEvent({
      ...validEvent("2099-01-01"),
      eventType: "Unlisted",
    }).error,
    "Please choose a valid event type.",
  );
  assert.equal(
    validateNewEvent({
      ...validEvent("2099-01-01"),
      imageUrl: "javascript:alert(1)",
    }).error,
    "Thumbnail image URL must use HTTP or HTTPS.",
  );
});
