import React, { useState, useCallback, useRef, useEffect } from "react";
import type Lenis from "lenis";
import { WEDDING_CONFIG, isPostWedding } from "@/config/dates";
import { useScrolledPast } from "../hooks/useScrolledPast";
import { Navigation } from "../components/layout/Navigation";
import { ScrollProgressBar } from "../components/layout/ScrollProgressBar";
import { MusicPlayerV2 } from "../components/layout/MusicPlayerV2";
import { OpeningExperience } from "../components/sections/OpeningExperience";
import { HeroSection } from "../components/sections/HeroSection";
import { PostWeddingHero } from "../components/sections/PostWeddingHero";
import { InvitationSection } from "../components/sections/InvitationSection";
import { OurStorySection } from "../components/sections/OurStorySection";
import { WeddingDetailsSection } from "../components/sections/WeddingDetailsSection";
import { GallerySection } from "../components/sections/GallerySection";
import { CountdownSection } from "../components/sections/CountdownSection";
import { RSVPSection } from "../components/sections/RSVPSection";
import { FilmSection } from "../components/sections/FilmSection";
import { AlbumsSection } from "../components/sections/AlbumsSection";
import { ThankYouSection } from "../components/sections/ThankYouSection";
import { ArrowUp } from "lucide-react";
import { useSmoothScroll } from "../hooks/useSmoothScroll";
// Styles travel with the page now that it is lazily routed at /v2
import "../styles/v2.css";

const NAV_ITEMS = [
  { id: "hero", label: "Home" },
  { id: "invitation", label: "Invitation" },
  { id: "story", label: "Story" },
  { id: "details", label: "Details" },
  { id: "gallery", label: "Gallery" },
  { id: "countdown", label: "Countdown" },
  { id: "rsvp", label: "RSVP" },
];

/** After the wedding the invitation-only sections are dropped, so the menu shrinks with them. */
const POST_WEDDING_NAV_ITEMS = [
  { id: "hero", label: "Home" },
  { id: "story", label: "Story" },
  { id: "albums", label: "Wedding Album" },
  { id: "gallery", label: "Gallery" },
  { id: "film", label: "Film" },
];

/** Back-to-top button — owns its own scroll threshold so the page doesn't re-render. */
const BackToTop: React.FC<{ lenisRef: React.MutableRefObject<Lenis | null> }> = ({ lenisRef }) => {
  const visible = useScrolledPast(600);
  return (
    <button
      className={`v2-back-to-top ${visible ? "visible" : ""}`}
      onClick={() => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
      aria-label="Back to top"
    >
      <ArrowUp size={18} />
    </button>
  );
};

/**
 * Wedding V2 — Main page composing all sections.
 * Storytelling flow: Opening → Hero → Invitation → Story → Details → Gallery → Countdown → RSVP → Film → Thank You
 * After the wedding: Hero (video) → Story → Wedding Album → Gallery → Film → Thank You
 *
 * Perf rule: no scroll-position state at this level. Anything that reacts to
 * scrolling (progress bar, back-to-top, nav highlight, music-player reveal)
 * owns that state itself, so scrolling never re-renders every section.
 */
const WeddingV2: React.FC = () => {
  const lenisRef = useSmoothScroll();
  // Once the wedding has passed the envelope intro is skipped entirely and
  // the hero becomes the looping thank-you video.
  const [postWedding] = useState(isPostWedding);
  const [openingComplete, setOpeningComplete] = useState(postWedding);
  // Flips slightly before openingComplete — when the intro's light bloom
  // peaks — so the hero's entrance plays as the intro dissolves.
  const [heroPlay, setHeroPlay] = useState(postWedding);
  const forcePlayRef = useRef<(() => void) | null>(null);

  const handleNavigate = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: 0 });
      } else {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [lenisRef],
  );

  const handleOpeningComplete = useCallback(() => {
    setOpeningComplete(true);
  }, []);

  const handleOpeningReveal = useCallback(() => {
    setHeroPlay(true);
  }, []);

  const handleOpeningStart = useCallback(() => {
    forcePlayRef.current?.();
  }, []);

  // Set document title. After the wedding the tab (and what Google reads once
  // it renders the page) says they are married, not that an invitation is open.
  useEffect(() => {
    const { displayNames, tagline } = WEDDING_CONFIG.couple;
    if (!postWedding) {
      document.title = `${displayNames} · ${tagline}`;
      return;
    }
    const title = `${displayNames} · Married on 2 January 2027`;
    const description = `${displayNames} are married! Thank you for your prayers and blessings — enjoy the wedding album, gallery and pre-wedding film.`;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
  }, [postWedding]);

  return (
    <div className="v2-root">
      <ScrollProgressBar />

      {/* Opening Experience — never shown once the wedding is over */}
      {!postWedding && !openingComplete && (
        <OpeningExperience
          onComplete={handleOpeningComplete}
          onStart={handleOpeningStart}
          onReveal={handleOpeningReveal}
        />
      )}

      {/* Navigation */}
      {openingComplete && (
        <Navigation
          items={postWedding ? POST_WEDDING_NAV_ITEMS : NAV_ITEMS}
          onNavigate={handleNavigate}
        />
      )}

      {/* Sections */}
      <main>
        {postWedding ? (
          <>
            {/* Post-wedding: thank-you video → story → wedding albums → gallery → film → thanks.
                No invitation, celebrations, countdown or wishes form. */}
            <PostWeddingHero onEnter={() => handleNavigate("story")} />
            <OurStorySection onNavigate={handleNavigate} />
            <AlbumsSection />
            <GallerySection />
            <FilmSection />
            <ThankYouSection />
          </>
        ) : (
          <>
            <HeroSection play={heroPlay || openingComplete} onEnter={() => handleNavigate("invitation")} />
            <InvitationSection />
            <OurStorySection onNavigate={handleNavigate} />
            <WeddingDetailsSection />
            <GallerySection />
            <CountdownSection />
            <RSVPSection />
            <FilmSection />
            <ThankYouSection />
          </>
        )}
      </main>

      {/* Music Player — always rendered so forcePlayRef is available during opening */}
      <MusicPlayerV2
        autoPlay={openingComplete && WEDDING_CONFIG.features.autoPlayMusic}
        forcePlayRef={forcePlayRef}
      />

      <BackToTop lenisRef={lenisRef} />
    </div>
  );
};

export default WeddingV2;
