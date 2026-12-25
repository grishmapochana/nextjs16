import { notFound } from "next/navigation";
import { IEvent } from "../database";
import Image from "next/image";
import BookEvent from "./BookEvent";
import { getSimilarEventsBySlug } from "@/lib/actions";
import EventCard from "@/app/components/EventCard";
import { cacheLife } from "next/cache";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const EventDetailItem = ({
  icon,
  alt,
  label,
}: {
  icon: string;
  alt: string;
  label: string;
}) => {
  return (
    <div className="flex flex-row gap-2 items-center">
      <Image src={icon} alt={alt} width={17} height={17} />
      <p className="capitalize my-1">
        {alt}: {label}
      </p>
    </div>
  );
};

const EventAgenda = ({ agendaItems }: { agendaItems: Array<string> }) => {
  return (
    <div className="agenda">
      <h2>Agenda</h2>
      <ul className="">
        {agendaItems.map((a: string) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </div>
  );
};

const EventTags = ({ tags }: { tags: string[] }) => {
  console.log(tags);
  return (
    <section className="flex flex-row gap-1.5 flex-wrap">
      {tags.map((tag: string) => (
        <p className="pill" key={tag}>
          {tag}
        </p>
      ))}
    </section>
  );
};

const EventDetails = async ({ params }: { params: Promise<string> }) => {
  "use cache";
  cacheLife("hours");
  const slug = await params;

  const response = await fetch(`${BASE_URL}/api/events/${slug}`);

  const { event } = await response.json();

  if (!event) return notFound();
  const bookings = 10;

  const similarEvents: IEvent[] = await getSimilarEventsBySlug(slug);

  return (
    <section id="event">
      <div className="header">
        <h1>Event Descrition</h1>
        <p>{event.description}</p>
      </div>
      <div className="details">
        <div className="content">
          <Image
            src={event.image}
            alt="Event Banner"
            width={800}
            height={800}
            className="banner"
          />
          <section className="flex-col-gap-2">
            <h2>Overview</h2>
            <p>{event.overview}</p>
          </section>

          <section className="flex-col-gap-2">
            <h2>Event Details</h2>

            <EventDetailItem
              icon="/icons/calendar.svg"
              alt="date"
              label={event.date}
            />
            <EventDetailItem
              icon="/icons/clock.svg"
              alt="time"
              label={event.time}
            />
            <EventDetailItem
              icon="/icons/pin.svg"
              alt="venue"
              label={event.location}
            />
            <EventDetailItem
              icon="/icons/mode.svg"
              alt="mode"
              label={event.mode}
            />
            <EventDetailItem
              icon="/icons/audience.svg"
              alt="audience"
              label={event.audience}
            />
          </section>
          <EventAgenda agendaItems={event.agenda} />
          <section className="flex-col-gap-2">
            <h2>About the Organizer</h2>
            <p>{event.organizer}</p>
          </section>
          <EventTags tags={event.tags} />
        </div>

        <aside className="booking">
          <div className="signup-card">
            <h2>Book Your Spot</h2>
            {bookings > 0 ? (
              <p className="text-sm">
                Join {bookings} people who have already booked their spot!
              </p>
            ) : (
              <p className="text-sm">Be the first to book your spot!</p>
            )}

            <BookEvent eventId={event._id} slug={event.slug} />
          </div>
        </aside>
      </div>
      <div className="flex w-full flex-col gap-4 pt-20">
        <h2>Similar Events</h2>
        <div className="events">
          {similarEvents.length > 0 &&
            similarEvents.map((similarEvent: IEvent) => (
              <EventCard key={similarEvent.title} {...similarEvent} />
            ))}
        </div>
      </div>
    </section>
  );
};

export default EventDetails;
