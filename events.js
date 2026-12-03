const eventTypes = new Set([
  "Cleanup",
  "Plantation",
  "Donation",
  "Hackathon",
  "Seminar",
  "Workshop",
  "Cultural Event",
  "Other",
]);

export function validateNewEvent(input) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { error: "Please provide valid event details." };
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  const location =
    typeof input.location === "string" ? input.location.trim() : "";
  const imageUrl =
    typeof input.imageUrl === "string" ? input.imageUrl.trim() : "";
  const eventDate = typeof input.eventDate === "string" ? input.eventDate : "";
  const eventType =
    typeof input.eventType === "string" ? input.eventType : "";

  if (!title || title.length > 120) {
    return { error: "Event title is required and must be 120 characters or fewer." };
  }
  if (!description || description.length > 3000) {
    return {
      error: "Description is required and must be 3,000 characters or fewer.",
    };
  }
  if (!location || location.length > 200) {
    return {
      error: "Location is required and must be 200 characters or fewer.",
    };
  }
  if (!eventTypes.has(eventType)) {
    return { error: "Please choose a valid event type." };
  }
  if (!imageUrl || imageUrl.length > 2048) {
    return { error: "Please provide a valid thumbnail image URL." };
  }

  let parsedImageUrl;
  try {
    parsedImageUrl = new URL(imageUrl);
  } catch {
    return { error: "Please provide a valid thumbnail image URL." };
  }

  if (!["http:", "https:"].includes(parsedImageUrl.protocol)) {
    return { error: "Thumbnail image URL must use HTTP or HTTPS." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    return { error: "Please provide a valid event date." };
  }

  const parsedEventDate = new Date(`${eventDate}T00:00:00.000Z`);
  if (
    Number.isNaN(parsedEventDate.getTime()) ||
    parsedEventDate.toISOString().slice(0, 10) !== eventDate
  ) {
    return { error: "Please provide a valid event date." };
  }
  if (eventDate <= new Date().toISOString().slice(0, 10)) {
    return { error: "Event date must be in the future." };
  }

  return {
    data: { title, description, location, imageUrl, eventDate, eventType },
  };
}
