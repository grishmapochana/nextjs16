"use server";
import Booking from "@/app/database/booking.model";
import connectDB from "./mongodb";

export const createBooking = async ({
  eventId,
  slug,
  email,
}: {
  eventId: string;
  slug: string;
  email: string;
}) => {
  try {
    await connectDB();
    const booking = await Booking.create({ eventId, slug, email });
    return {
      success: true,
      booking: {
        id: booking._id.toString(),
        eventId: booking.eventId.toString(),
        slug: booking.slug,
        email: booking.email,
        createdAt: booking.createdAt.toISOString(),
      },
    };
  } catch (e) {
    console.error("create booking failed", e);
    return { success: false, error: e };
  }
};
