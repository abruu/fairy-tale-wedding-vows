// Wedding event configuration — ALL content is driven from this config

/** Deployed site URL — used for absolute URLs in OG tags, share links, etc. */
export const SITE_URL = "https://www.abrinelsa.in";

/** Build an absolute URL from a root-relative path (e.g. "/abrinelsa/1.jpg" → "https://www.abrinelsa.in/abrinelsa/1.jpg") */
export const absoluteUrl = (path: string) =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

// ─── Invite side (one site, two invitations) ───
// The groom's family shares the plain URL; the bride's family shares `/b`.
//   groom (default): Abrin first, the WEDDING is the headline event.
//   bride  (`/b`)  : Elsa first, the BETROTHAL is the headline event.
// Share `/b`, not `?=b`: link previews (WhatsApp etc.) don't run JS and are
// keyed on the path, so only `/b` gets the betrothal share image — the build
// writes a separate dist/b/index.html for it (see vite.config.ts).
// Old `?=b`, `?b`, `?side=b` and `?v=b` links still open the bride side.
export type InviteSide = "groom" | "bride";

/** Path of the bride's-family invite — also the folder the build writes its HTML to. */
export const BRIDE_INVITE_PATH = "/b";

// globalThis rather than `window`: this file is also loaded by vite.config.ts
// (Node, no DOM types) to generate the calendar files.
const currentLocation = (
  globalThis as { location?: { search?: string; pathname?: string } }
).location;

export const detectInviteSide = (
  search: string = currentLocation?.search ?? "",
  pathname: string = currentLocation?.pathname ?? "",
): InviteSide => {
  if (pathname.replace(/\/+$/, "").toLowerCase() === BRIDE_INVITE_PATH)
    return "bride";
  for (const [key, value] of new URLSearchParams(search)) {
    if (key.toLowerCase() === "b" || value.toLowerCase() === "b")
      return "bride";
  }
  return "groom";
};

/** Read once at load — the invite side never changes during a visit. */
const inviteSide: InviteSide = detectInviteSide();

// ─── Canonical couple data ───
const groomName = "Abrin C Saiju";
const brideName = "Elsa P Francis";
/** Bride's side is shown first on the bride's-family invite (`?=b`). */
const brideFirst = inviteSide === "bride";
/** Event the invite leads with: `dates`/`events` keys and its display name. */
const featured = brideFirst
  ? ({
      dateKey: "engagement",
      eventKey: "betrothal",
      label: "Betrothal",
    } as const)
  : ({ dateKey: "wedding", eventKey: "wedding", label: "Wedding" } as const);

const firstPerson = brideFirst ? brideName : groomName;
const secondPerson = brideFirst ? groomName : brideName;
const firstShort = brideFirst
  ? brideName.split(" ")[0]
  : groomName.split(" ")[0];
const secondShort = brideFirst
  ? groomName.split(" ")[0]
  : brideName.split(" ")[0];

export const WEDDING_CONFIG = {
  // ─── Couple & Content ───
  invite: {
    side: inviteSide,
    /** The headline event for this invite — highlighted across the site. */
    featured,
  },

  couple: {
    /** Canonical names (always groom then bride regardless of display order) */
    groomName,
    brideName,
    /** true on the bride's-family invite (`/b`) — set from the URL, see top of file */
    brideFirst,
    /** Display names (computed from brideFirst flag) */
    name1: firstPerson,
    name2: secondPerson,
    /** First names in display order — hero, intro, anywhere space is tight */
    shortName1: firstShort,
    shortName2: secondShort,
    /** Short display (hero heading) */
    displayNames: `${firstShort} & ${secondShort}`,
    /** Hero tagline above names */
    tagline: `${featured.label} Invitation`,
    /** Primary wedding message */
    weddingMessage: "We are getting married",
    /** Supporting sub-message */
    supportingMessage:
      '"So then, they are no longer two but one flesh. Therefore what God has joined together, let not man separate." — Matthew 19:6',
    // ─── Family / Invitation ───
    groomParents: "Mr. Saiju Thomas (Late) & Mrs. Ajitha Saiju",
    groomAddress: "Chalissery (H), Manakody P.O., Thrissur",
    groomHouseShort: "Chalissery",
    brideParents: "Mr. Babu Antony & Mrs. Tessy P Zacharia",
    brideAddress: "Pidiencheril (H), Anickadu P.O., Pallickathodu, Kottayam",
    brideHouseShort: "Pidiencheril",
    invitationIntro: `With the grace of God and the blessings of our families, we joyfully invite you to celebrate our ${featured.label.toLowerCase()}`,
    /** "Sharing the happiness" credits in the footer, one list per family. */
    sharingHappiness: {
      groomFamily: ["Amil Mariya Saiju", "Sr. Soji Mariya (CMC)"],
      brideFamily: [
        "Issan Bony",
        "Johnathan Raise Charles",
        "Amaris Liss Charles",
        "Nathan Bony",
      ],
    },
  },

  // ─── Event Dates (ISO with timezone) ───--
  dates: {
    engagement: "2026-12-28T11:00:00+05:30", // Betrothal — Mon 28 Dec 2026, 11 AM
    wedding: "2027-01-02T11:00:00+05:30", // Wedding — Sat 2 Jan 2027, 11 AM
  },

  // ─── Detailed Event Info ───
  events: {
    betrothal: {
      /** End time for "Add to calendar" — assumed ceremony + lunch (~3 h); adjust if known. */
      calendarEnd: "2026-12-28T14:00:00+05:30",
      /** The betrothal card leaves the Celebrations section from this moment (midnight IST after the day). */
      hideCardAfter: "2026-01-01T00:00:00+05:30", // TEST — real value: "2026-12-29T00:00:00+05:30"
      dateLabel: "Monday, 28th December 2026",
      time: "11:00 AM",
      venue: "St. Mary's Church, Elamgulam, Kottayam",
      /** Short "venue · city" line for the intro and hero */
      venueShort: "St. Mary's Church · Elamgulam, Kottayam",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=St.+Mary%27s+Church%2C+Elamgulam",
      /** Heading for the meal/reception row on the event card */
      receptionLabel: "Lunch",
      receptionVenue:
        "Orchard River Mansion Homestay & Convention Centre, Pulickakandathil, Near Murikkumpuzha Devi Temple, Parappaly Road, Pala, Kottayam",
      receptionMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Orchard+River+Mansion+Homestay+%26+Convention+Centre%2C+Pala",
    },
    wedding: {
      /** End time for "Add to calendar" — assumed ceremony + lunch (~3 h); adjust if known. */
      calendarEnd: "2027-01-02T14:00:00+05:30",
      dateLabel: "Saturday, 2nd January 2027",
      time: "11:00 AM",
      venue: "St. Antony's Church, Arimpur, Thrissur",
      /** Short "venue · city" line for the intro and hero */
      venueShort: "St. Antony's Church · Arimpur, Thrissur",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=St.+Antony%27s+Church%2C+Arimpur%2C+Thrissur",
      /** Heading for the meal/reception row on the event card */
      receptionLabel: "Lunch",
      receptionVenue: "St. Antony's Community (Parish) Hall, Arimpur, Thrissur",
      receptionMapsUrl: "https://maps.app.goo.gl/EbqTPVGpwtMhWCc69",
    },
  },

  // ─── Post-Wedding Mode ───
  // Once `activeFrom` passes, the site stops showing the envelope intro
  // entirely and opens straight onto a looping celebration video with a
  // thank-you message in place of the usual hero.
  postWedding: {
    /** ISO with offset — the moment the site flips into post-wedding mode. */
    activeFrom: "2026-01-01T00:00:00+05:30", // TEST — real value: "2027-01-03T00:00:00+05:30"
    /** Plays muted on loop, full-viewport. */
    video: "/video/post-wedding.mp4",
    eyebrow: "With all our love",
    heading: "We're Married",
    message:
      "Thank you to every single person who stood with us, prayed for us and celebrated this day alongside us. We carry your love with us into this new life together.",
  },

  // ─── Scripture Banner ───
  scripture: {
    quote:
      '"So then, they are no longer two but one flesh. Therefore what God has joined together, let not man separate."',
    reference: "Matthew 19:6",
  },

  // ─── Our Story Items ───
  // Sticky-scroll "Our Journey" chapters. Copy is deliberately generic —
  // TODO: replace titles/content with the couple's own words.
  //  - `event`: shows that date from `dates` beside the label.
  //  - `image`: optional per-chapter photo (defaults to media.heroBgImage).
  //  - `focus`: where the framed "camera" settles — x/y is the point of the
  //    photo (in %) to centre in the frame, scale is the zoom. With a single
  //    shared photo this turns the chapters into a slow tour across it.
  story: {
    items: [
      {
        label: "The Beginning",
        title: "Two paths, one plan",
        content:
          "Long before we knew it, our steps were already being guided toward each other — two lives, gently woven into one story by grace.",
        focus: { x: 66, y: 43, scale: 2 }, // her
      },
      {
        label: "The Blessing",
        title: "Two families, one heart",
        content:
          "With the prayers and blessings of our parents and loved ones, a quiet hope grew into a promise we were ready to make.",
        focus: { x: 41, y: 28, scale: 2 }, // him
      },
      {
        label: "The Betrothal",
        event: "engagement",
        title: "A promise before God",
        content:
          "Surrounded by family, we exchange our first vows — a sacred beginning, held in faith and sealed in love.",
        focus: { x: 54, y: 36, scale: 1.4 }, // both
      },
      {
        label: "The Wedding",
        event: "wedding",
        title: "And so, forever begins",
        content:
          "Two become one. We would be honoured to have you with us on the day our journey truly begins.",
        focus: { x: 50, y: 45, scale: 1.02 }, // full photo
      },
    ] as {
      label: string;
      title: string;
      content: string;
      event?: "engagement" | "wedding";
      image?: string;
      focus?: { x: number; y: number; scale: number };
    }[],
  },

  // ─── Countdown Behaviour ───
  countdown: {
    /** Style: "premium" | "minimal" */
    style: "premium" as "premium" | "minimal",
    /** Labels for countdown */
    engagementLabel: "Countdown to Betrothal",
    weddingLabel: "Countdown to Our Wedding",
    /** Show dual-event timeline indicator on hero */
    showDualEventTimeline: true,
    /** Engagement event label in timeline */
    engagementTimelineLabel: "Betrothal",
    /** Wedding event label in timeline */
    weddingTimelineLabel: "Wedding",
    /** Shown in place of a live counter once the betrothal date has passed */
    pastEngagementLabel: "Engaged",
  },

  // ─── Text Overlay / Visibility ───
  textOverlay: {
    /** Hero overlay gradient — strengthened for readability */
    heroGradient:
      "linear-gradient(to bottom, rgba(10,5,5,0.65) 0%, rgba(10,5,5,0.35) 35%, rgba(10,5,5,0.50) 65%, rgba(10,5,5,0.75) 100%)",
    /** Glass effect behind hero text block */
    heroGlass: {
      enabled: false,
      background: "rgba(10, 5, 5, 0.30)",
      blur: 12, // px
      borderRadius: 24, // px
      border: "1px solid rgba(230,203,168,0.15)",
    },
    /** Text shadow for hero text */
    textShadow: "0 2px 24px rgba(0,0,0,0.6), 0 4px 48px rgba(0,0,0,0.35)",
    /** Name-specific stronger shadow */
    nameShadow: "0 2px 28px rgba(0,0,0,0.65), 0 6px 52px rgba(0,0,0,0.4)",
  },

  // ─── Media Configuration ───
  media: {
    youtubeUrl: "", // TODO: fill in real video URL if used
    musicUrl: "/music/msuic1.mp3",
    /** Hero background image — webp: same photo as abrinelsa.jpg at ~40% the size */
    heroBgImage: "/abrinelsa/abrinelsa.webp", // TODO: replace with a real hero photo once gallery assets are ready
    /** OG / share image (absolute URL for social crawlers) */
    ogImage: absoluteUrl("/og-abrin-elsa.jpg"),
    /** Intro sequence video (desktop) */
    introVideoDesktop: "/video/opening_envlop.mp4",
    /**
     * TODO: currently reusing the desktop cut (8.5 MB). Replace with a real
     * shorter/lower-res vertical export for mobile viewports once available.
     */
    introVideoMobile: "/video/opening_envlop.mp4",
    /**
     * Seconds into the intro at which the curtain reveal fires — set to the
     * beat where the envelope finishes opening. The reveal does not wait for
     * the video to end.
     */
    introRevealAtSeconds: 4.5,
    /**
     * Pre-wedding film (portrait 9:16, 46 s) shown after the wishes section.
     * Compressed from "Prewed _ FILM.mp4" (4K, 69 MB): phones get the 720p
     * cut, larger screens the 1080p one.
     */
    prewedFilm: {
      src720: "/video/prewed-film-720.mp4",
      src1080: "/video/prewed-film-1080.mp4",
      poster: "/video/prewed-film-poster.webp",
      /** Two stills from the film that float beside it as parallax layers */
      stills: ["/video/prewed-still-a.webp", "/video/prewed-still-b.webp"],
    },
    fireworks: {
      duration: 50000,
      intensity: 7,
      startDelay: 500,
    },
  },

  // ─── Video Intro Screen ───
  videoIntro: {
    /** Top flourish line */
    topFlourish: `You are invited to the ${featured.label.toLowerCase()} of`,
    /** "The Wedding of" label */
    weddingOfLabel: "The Wedding of",
    /** CTA text below play button */
    ctaText: "Open the invitation",
  },

  // ─── Preloader ───
  preloader: {
    /** Names shown on preloader screen */
    names: `${firstShort} & ${secondShort}`,
    /** Scripture quote */
    scriptureQuote: '"What God has joined together, let not man separate"',
    /** Scripture reference */
    scriptureRef: "Matthew 19:6",
  },

  // ─── Post-wedding photo albums ───
  // Shown only after the wedding. Add photos to /public/abrinelsa and list them
  // here as { src, alt }; while a list is empty its tab shows "photos coming soon".
  albums: {
    betrothal: [] as { src: string; alt: string }[],
    wedding: [] as { src: string; alt: string }[],
    comingSoon: "Our photographers are still putting these together. We'll upload them here very soon — please check back.",
  },

  // ─── Gallery ───
  // TODO: only one couple photo exists under /public/abrinelsa today (abrinelsa.jpg).
  // Add real gallery photos to /public/abrinelsa and list them here.
  gallery: {
    images: [
      {
        src: "/abrinelsa/abrinelsa.jpg",
        alt: "Abrin and Elsa",
      },
      {
        src: "/abrinelsa/couple-2.jpg",
        alt: "The couple holding hands on the steps of a heritage doorway",
      },
      {
        src: "/abrinelsa/couple-3.jpg",
        alt: "Abrin and Elsa walking hand in hand down a Fort Kochi street",
      },
      {
        src: "/abrinelsa/couple-4.jpg",
        alt: "Abrin twirling Elsa on a heritage street",
      },
      {
        src: "/abrinelsa/couple-5.jpg",
        alt: "Abrin and Elsa strolling together, smiling at each other",
      },
      {
        src: "/abrinelsa/couple-6.jpg",
        alt: "Abrin and Elsa sitting together on a green bench",
      },
      {
        src: "/abrinelsa/couple-7.jpg",
        alt: "Abrin and Elsa",
      },
      {
        src: "/abrinelsa/couple-8.jpg",
        alt: "Abrin and Elsa laughing together on a spiral staircase beside a red wall",
      },
      {
        src: "/abrinelsa/couple-9.jpg",
        alt: "Abrin and Elsa running hand in hand past a whitewashed heritage house",
      },
      {
        src: "/abrinelsa/couple-10.jpg",
        alt: "Abrin and Elsa walking down a Fort Kochi lane",
      },
    ],
  },

  // ─── Hero Corner Frame Images ───
  // TODO: replace with real gallery photos once available (currently reusing the one couple photo)
  heroCornerFrames: [
    {
      src: "/abrinelsa/abrinelsa.jpg",
      position: "top-[22%] left-14",
      size: "w-28 h-28",
      animation: "animate-wiggle",
    },
    {
      src: "/abrinelsa/abrinelsa.jpg",
      position: "top-[22%] right-14",
      size: "w-28 h-28",
      animation: "animate-wiggle-delay",
    },
    {
      src: "/abrinelsa/abrinelsa.jpg",
      position: "bottom-[24%] left-14",
      size: "w-24 h-24",
      animation: "animate-wiggle-delay-2",
    },
    {
      src: "/abrinelsa/abrinelsa.jpg",
      position: "bottom-[24%] right-14",
      size: "w-24 h-24",
      animation: "animate-wiggle",
    },
  ],

  // ─── Email Configuration ───
  email: {
    /** Email addresses to receive wedding wishes (can be single email or array of emails) */
    recipientEmails: ["abrinsaiju@gmail.com,elsapfrancis@gmail.com"], // TODO: fill in recipient email for RSVP/wishes
    /** EmailJS configuration (free service) */
    emailJS: {
      serviceId: "service_qjht1ax", // Replace with your EmailJS service ID
      templateId: "template_3xnyrgi", // Replace with your EmailJS template ID
      publicKey: "06oig93wOq67ST0Sc", // Replace with your EmailJS public key
    },
  },

  // ─── Feature Flags ───
  //test1
  features: {
    autoPlayMusic: true,
    showFireworks: false,
    showVideo: false,
    /** Enable parallax on hero section */
    heroParallax: true,
    /** Enable floating decorations */
    floatingDecorations: true,

    countdownTriggers: {
      enabled: true,
      showFireworks: true,
      showVideo: true,
      fireworksDuration: 60000,
    },
  },
};

/**
 * True once the wedding is behind us. Drives the whole post-wedding switch:
 * the intro is skipped and the hero becomes the looping thank-you video.
 * Evaluated per call rather than cached, so a long-lived tab flips over too.
 */
export const isPostWedding = () =>
  Date.now() >= new Date(WEDDING_CONFIG.postWedding.activeFrom).getTime();
