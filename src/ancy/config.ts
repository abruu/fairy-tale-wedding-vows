/**
 * Ashish & Ancy — Wedding invitation (hosted by the groom's family).
 * Every word and image on the page comes from this file.
 *
 * Content marked `TODO` / lorem ipsum is a placeholder the family will
 * supply later — everything else is copied from the printed invitation.
 */

/** Deployed site URL — used for absolute OG/share URLs. TODO: set the real domain. */
export const SITE_URL = "https://ashishancy.vercel.app";

const LOREM_SHORT =
  "Lo rem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
const LOREM_LONG =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus, posuere velit aliquet. Donec ullamcorper nulla non metus auctor fringilla, vestibulum id ligula porta felis euismod semper.";

export const SITE = {
  couple: {
    bride: "Ancy",
    groom: "Ashish",
    /** Shown in the monogram / favicon */
    monogram: ["A", "A"] as const,
    /** Interlaced A A monogram (560px for the opening seal, 200px for the header) */
    logo: "/ancy-ashish/monogram.webp",
    logoSm: "/ancy-ashish/monogram-sm.webp",
    /** Watercolour flower ring framing the monogram on the opening screen */
    wreath: "/ancy-ashish/wreath.webp",
  },

  // ─── Families (the groom's family hosts the wedding) ───
  groomFamily: {
    parents: "Mrs. Reena Johnson & Mr. Johnson P. G (Late)",
    house: "Punnassery House",
    address: "Yordhanapuram, Angamaly - Kalady, Ernakulam",
  },
  brideFamily: {
    relation: "D/o",
    parents: "Mrs. Reena Francis & Mr. Francis C.A",
    house: "Chiriyankandath House",
    address: "Kayyala Road, Olarikkara, Pullazhi P.O, Thrissur - 680012",
  },

  invitation: {
    hosts: "Mrs. Reena Johnson & Mr. Johnson P. G (Late)",
    body: "Cordially invite your gracious presence and blessings with family on the auspicious occasion of the Holy Matrimony of our son",
    blessedLine: "Which will be solemnised on",
  },

  // ─── The one event on this site ───
  wedding: {
    title: "Holy Matrimony",
    iso: "2027-01-10T12:05:00+05:30",
    /** Used for calendar files — a sensible window, not printed anywhere */
    endIso: "2027-01-10T15:00:00+05:30",
    dateLabel: "Sunday, 10 January 2027",
    time: "12:05 PM",
    venue: "St. John the Baptist Church, Yordhanapuram, Angamaly - Kalady",
    /** Empty hides the "Lunch" line. */
    lunch: "St. John the Baptist Church Parish Hall, Yordhanapuram",
    mapsQuery: "St. John the Baptist Church, Yordhanapuram, Angamaly - Kalady",
    /** TODO: paste the exact Google Maps share link if the family has one */
    mapsUrl: "",
  },

  /** Small note at the foot of the invitation card; it disappears once the betrothal day is over. */
  betrothal: {
    title: "Betrothal",
    /** The note is hidden from this moment on (midnight IST after the betrothal day). */
    hideAfter: "2027-01-03T00:00:00+05:30",
    dateLabel: "Saturday, 02 January 2027",
    time: "11:00 AM",
    venue: "Little Flower Church, Olarikkara, Thrissur",
  },

  scripture: [
    {
      quote: "“Therefore what God has joined together, let no one separate.”",
      reference: "Mark 10:9",
    },
  ],
  story: [
    {
      label: "Lorem ipsum",
      title: "Where it began",
      text: LOREM_SHORT,
      photo: "couple-2",
    },
    {
      label: "Dolor sit amet",
      title: "The question",
      text: LOREM_LONG,
      photo: "couple-3",
    },
    {
      label: "10 · 01 · 2027",
      title: "Forever, blessed",
      text: LOREM_SHORT,
      photo: "couple-1",
    },
  ],
  footerNote: LOREM_SHORT,
  /** Signed at the foot of the page. */
  footerLead: "Sharing the happiness",
  footerName: "Alwin, Anju, Akshay, Evan",

  // ─── Photos (/public/ancy-ashish) ───
  photos: [
    { id: "couple-1", alt: "Ashish and Ancy among blush roses" },
    { id: "couple-2", alt: "Ashish and Ancy sitting together" },
    { id: "couple-3", alt: "Ashish and Ancy in the garden" },
  ],
  heroPhoto: "couple-1",

  // ─── Media ───
  /** TODO: the couple's own song. Empty string hides the music button. */
  /** msuic1.mp3 with the first 1s and the trailing silence cut, so it loops straight back with no pause */
  musicUrl: "/music/ancy-ashish.mp3",

  // ─── Wishes (EmailJS) ───
  wishes: {
    /** TODO: who receives the wishes. Empty → the form shows "opening soon" instead of sending. */
    recipientEmails: ["ashishlive4@gmail.com"] as string[],
  },

  // ─── SEO / sharing ───
  seo: {
    title: "Ashish & Ancy · Wedding · 10 January 2027",
    description:
      "Ashish & Ancy — Holy Matrimony on Sunday, 10 January 2027 at 12:05 PM, St. John the Baptist Church, Yordhanapuram, Angamaly - Kalady. With the blessings of our families, you are warmly invited.",
    ogImage: "/ancy-ashish/og.jpg",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    themeColor: "#f7f3ea",
    locale: "en_IN",
  },
};

/** On this site the groom is named first: "Ashish & Ancy". */
export const NAMES = {
  first: SITE.couple.groom,
  second: SITE.couple.bride,
  joined: `${SITE.couple.groom} & ${SITE.couple.bride}`,
};

export const photoSrc = (id: string, size: "full" | "sm" = "full") => ({
  webp: `/ancy-ashish/${id}${size === "sm" ? "-sm" : ""}.webp`,
  jpg: `/ancy-ashish/${id}.jpg`,
});

export const mapsLink = (ev: { mapsUrl: string; mapsQuery: string }) =>
  ev.mapsUrl ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.mapsQuery)}`;

/** Google Calendar "add event" link — needs no backend or .ics file. */
export const calendarLink = (ev: {
  title: string;
  iso: string;
  endIso: string;
  venue: string;
}) => {
  const fmt = (iso: string) =>
    new Date(iso)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${ev.title} · ${NAMES.joined}`,
    dates: `${fmt(ev.iso)}/${fmt(ev.endIso)}`,
    location: ev.venue,
    details: `${SITE_URL}`,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
};
