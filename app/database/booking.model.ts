import { Schema, model, models, type Model, type Types } from "mongoose";
import Event from "./event.model";

export interface IBooking {
  eventId: Types.ObjectId;
  email: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

// Practical format check; only a confirmation email can prove an address exists.
const EMAIL_PATTERN =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

// Bookings reference events rather than embedding them, so event details
// live in one place and an event's bookings can grow without limit.
const bookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "eventId is required"],
      index: true,
    },
    email: {
      type: String,
      required: [true, "email is required"],
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: [EMAIL_PATTERN, "Invalid email address"],
    },
    slug: {
      type: String,
      required: [true, "slug is required"],
      trim: true,
    },
  },
  { timestamps: true },
);

// MongoDB has no foreign keys, so confirm the event exists before saving.
// Skipped when eventId is unchanged, to avoid a needless query.
bookingSchema.pre("save", async function () {
  if (!this.isModified("eventId")) return;

  // Join the save's session so events created in the same transaction are seen.
  const exists = await Event.exists({ _id: this.eventId }).session(
    this.$session(),
  );
  if (!exists) throw new Error(`Event ${this.eventId} does not exist`);
});

bookingSchema.index({ eventId: 1, email: 1 }, { unique: true });
bookingSchema.index({ slug: 1, createdAt: -1 });

bookingSchema.index({ eventId: 1, createdAt: -1 });

bookingSchema.index({ email: 1, createdAt: -1 });

const Booking =
  (models.Booking as Model<IBooking> | undefined) ??
  model<IBooking>("Booking", bookingSchema);

export default Booking;
