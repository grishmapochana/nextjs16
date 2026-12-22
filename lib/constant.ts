export const events = [
  {
    title: "Google I/O 2027",
    slug: "google-io-2027",
    image: "/images/event1.png",
    location: "Mountain View, CA",
    date: "May 18–19, 2027",
    time: "10:00 AM – 5:00 PM PT",
  },
  {
    title: "PyCon US 2027",
    slug: "pycon-us-2027",
    image: "/images/event2.png",
    location: "Long Beach, CA",
    date: "May 14–16, 2027",
    time: "9:00 AM – 5:00 PM PT",
  },
  {
    title: "FOSDEM 2027",
    slug: "fosdem-2027",
    image: "/images/event3.png",
    location: "Brussels, Belgium",
    date: "January 30–31, 2027",
    time: "9:00 AM – 6:00 PM CET",
  },
  {
    title: "KubeCon + CloudNativeCon North America 2027",
    slug: "kubecon-cloudnativecon-north-america-2027",
    image: "/images/event4.png",
    location: "New Orleans, LA",
    date: "November 8–11, 2027",
    time: "9:00 AM – 5:00 PM CT",
  },
  {
    title: "HackMIT 2027",
    slug: "hackmit-2027",
    image: "/images/event5.png",
    location: "MIT, Cambridge, MA",
    date: "September 18–19, 2027",
    time: "9:00 AM – 9:00 PM ET",
  },
  {
    title: "AWS re:Invent 2027",
    slug: "aws-reinvent-2027",
    image: "/images/event6.png",
    location: "Las Vegas, NV",
    date: "November 29 – December 3, 2027",
    time: "8:30 AM – 5:00 PM PT",
  },
];

export type EventItem = {
  title: string;
  slug: string;
  image: string;
  location: string;
  date: string;
  time: string;
};
