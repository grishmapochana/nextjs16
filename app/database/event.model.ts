import { Schema, model, models, type Model } from "mongoose";

export const EVENT_MODES = ["online", "offline", "hybrid"] as const;
export type EventMode = (typeof EVENT_MODES)[number];

export interface IEvent {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24-hour)
  mode: EventMode;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// `trim` runs before validation, so whitespace-only values fail `required`.
const requiredString = {
  type: String,
  required: [true, "{PATH} is required"] as [boolean, string],
  trim: true,
};

const limitedString = (max: number) => ({
  ...requiredString,
  maxlength: [max, `{PATH} cannot exceed ${max} characters`] as [
    number,
    string,
  ],
});

// Arrays need at least one item, and no item may be blank.
const requiredStringArray = {
  type: [{ type: String, trim: true }],
  required: true,
  validate: {
    validator: (items: string[]): boolean =>
      items.length > 0 && items.every((item) => Boolean(item?.trim())),
    message: "{PATH} must contain at least one non-empty item",
  },
};

const eventSchema = new Schema<IEvent>(
  {
    title: limitedString(100),
    // Not `required`: validation runs before the pre-save hook that creates it.
    // `unique` creates the unique index.
    slug: { type: String, unique: true },
    description: limitedString(1000),
    overview: limitedString(500),
    image: requiredString,
    venue: requiredString,
    location: requiredString,
    date: requiredString,
    time: requiredString,
    mode: {
      ...requiredString,
      lowercase: true, // applied before the enum check
      enum: {
        values: EVENT_MODES,
        message: `mode must be one of: ${EVENT_MODES.join(", ")}`,
      },
    },
    audience: requiredString,
    agenda: requiredStringArray,
    organizer: requiredString,
    tags: requiredStringArray,
  },
  { timestamps: true },
);

// Strips accents, then collapses every run of non-alphanumerics into a hyphen.
// Letters and numbers from any script are kept.
function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

// Accepts YYYY-MM-DD, YYYY/MM/DD or an ISO datetime. The written calendar date
// is kept as is, so server time zones cannot shift an event to another day.
function normalizeDate(value: string): string {
  const match = /^(\d{4})([-/])(\d{1,2})\2(\d{1,2})(?:T.*)?$/.exec(value);
  if (!match) throw new Error(`Invalid date "${value}": use YYYY-MM-DD`);

  const [year, month, day] = [match[1], match[3], match[4]].map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  // Date rolls impossible values over (Feb 30 -> Mar 2), so compare the parts.
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new Error(`Invalid date "${value}": no such calendar day`);
  }
  return date.toISOString().slice(0, 10);
}

// Accepts 24-hour ("18:30") or 12-hour ("6:30 PM", "6pm") input.
function normalizeTime(value: string): string {
  const match = /^(\d{1,2})(?::(\d{2}))?\s*([ap]\.?m\.?)?$/i.exec(value);
  const error = new Error(`Invalid time "${value}": use HH:mm or h:mm AM/PM`);
  // A bare number such as "6" is ambiguous.
  if (!match || (!match[2] && !match[3])) throw error;

  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const period = match[3]?.[0].toLowerCase();

  if (period) {
    if (hours < 1 || hours > 12) throw error;
    hours = (hours % 12) + (period === "p" ? 12 : 0);
  }
  if (hours > 23 || minutes > 59) throw error;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

eventSchema.pre("save", function () {
  // Regenerate only on title changes so existing URLs stay stable.
  if (this.isModified("title")) {
    const slug = slugify(this.title);
    if (!slug) throw new Error("Title must contain a letter or number");
    this.slug = slug;
  }
  if (this.isModified("date")) this.date = normalizeDate(this.date);
  if (this.isModified("time")) this.time = normalizeTime(this.time);
});

// Reuse the compiled model across Next.js hot reloads.
const Event =
  (models.Event as Model<IEvent> | undefined) ??
  model<IEvent>("Event", eventSchema);

export default Event;
