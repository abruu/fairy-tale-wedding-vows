import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { Play, Volume2, VolumeX } from "lucide-react";
import { WEDDING_CONFIG } from "@/config/dates";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { SectionHeader } from "../shared/SectionHeader";

/**
 * Fired on window when the film's sound turns on/off, so the background song
 * steps aside while guests listen (MusicPlayerV2 listens for it).
 */
export const FILM_AUDIO_EVENT = "v2:film-audio";
const announceAudio = (playing: boolean) =>
  window.dispatchEvent(new CustomEvent(FILM_AUDIO_EVENT, { detail: { playing } }));

/** Phones get the 720p cut; bigger screens the 1080p one when the frame is drawn large enough to need it. */
const pickSource = () => {
  const { src720, src1080 } = WEDDING_CONFIG.media.prewedFilm;
  if (window.innerWidth < 768) return src720;
  const frameWidth = Math.min(window.innerWidth * 0.8, window.innerHeight * 0.78 * (9 / 16));
  return frameWidth * (window.devicePixelRatio || 1) > 760 ? src1080 : src720;
};

/**
 * Pre-wedding film — a pinned, scroll-driven stage with three depth layers:
 *   back   the couple's names in outlined italic, drifting sideways slowly
 *   middle two stills from the film, floating up at different speeds
 *   front  the film itself in an arched window that grows into place, with
 *          the footage drifting inside it (window parallax)
 * The film plays muted while on screen and pauses off screen. "Tap for sound"
 * restarts it with audio and pauses the background song until sound is
 * turned off or the guest scrolls away.
 *
 * Scroll effects use framer-motion's useScroll (native scroll + Lenis) —
 * never GSAP ScrollTrigger, see useSmoothScroll.ts.
 */
export const FilmSection: React.FC = () => {
  const film = WEDDING_CONFIG.media.prewedFilm;
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [src, setSrc] = useState<string | null>(null);
  const [inView, setInView] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const heardFromStart = useRef(false);
  const timeline = useMotionValue(0);

  // ── Scroll choreography ──
  // 0 → track top meets viewport bottom, 1 → track bottom leaves the top.
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start end", "end start"] });
  // A light spring on top of the scroll gives the layers a soft, glassy follow.
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.35 });

  const frameScale = useTransform(p, [0.08, 0.4, 0.7, 0.95], reduced ? [1, 1, 1, 1] : [0.6, 1, 1, 0.88]);
  const frameRotate = useTransform(p, [0.08, 0.4], reduced ? [0, 0] : [-5, 0]);
  const frameRadius = useTransform(p, [0.08, 0.4], reduced ? [26, 26] : [60, 26]);
  const footageScale = useTransform(p, [0, 1], reduced ? [1, 1] : [1.32, 1.1]);
  const footageY = useTransform(p, [0, 1], reduced ? ["0%", "0%"] : ["-5%", "5%"]);
  const wordX = useTransform(p, [0, 1], reduced ? ["-10%", "-10%"] : ["12%", "-48%"]);
  const stillAY = useTransform(p, [0, 1], reduced ? ["0vh", "0vh"] : ["55vh", "-75vh"]);
  const stillARot = useTransform(p, [0, 1], reduced ? [-6, -6] : [-14, -3]);
  const stillBY = useTransform(p, [0, 1], reduced ? ["0vh", "0vh"] : ["30vh", "-38vh"]);
  const stillBRot = useTransform(p, [0, 1], reduced ? [7, 7] : [12, 3]);
  const captionOpacity = useTransform(p, [0.3, 0.42, 0.78, 0.9], reduced ? [1, 1, 1, 1] : [0, 1, 1, 0]);
  const captionY = useTransform(p, [0.3, 0.42], reduced ? [0, 0] : [16, 0]);

  // ── Load the video only when the section is a screen or so away ──
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSrc((s) => s ?? pickSource());
          io.disconnect();
        }
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // ── Play while the frame is mostly on screen ──
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.4), {
      threshold: [0, 0.4, 0.7],
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !src) return;
    if (inView && (!reduced || soundOn)) {
      void v.play().catch(() => {});
    } else if (!inView) {
      v.pause();
      if (soundOn) {
        v.muted = true;
        setSoundOn(false);
        announceAudio(false);
      }
    }
  }, [inView, src, reduced, soundOn]);

  // Hand the song back if the page goes away mid-film.
  useEffect(() => () => announceAudio(false), []);

  // ── Smooth progress line (timeupdate only fires ~4×/s) ──
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      if (v && v.duration) timeline.set(v.currentTime / v.duration);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, timeline]);

  const toggleSound = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (soundOn) {
      v.muted = true;
      setSoundOn(false);
      announceAudio(false);
      return;
    }
    // First time with sound: start from the beginning so the story is heard whole.
    if (!heardFromStart.current) {
      v.currentTime = 0;
      heardFromStart.current = true;
    }
    v.muted = false;
    void v.play().catch(() => {});
    setSoundOn(true);
    announceAudio(true);
  }, [soundOn]);

  // When the film ends with sound on, loop back silently and return the song.
  const onEnded = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (soundOn) {
      v.muted = true;
      setSoundOn(false);
      announceAudio(false);
      heardFromStart.current = false;
    }
    v.currentTime = 0;
    if (inView && !reduced) void v.play().catch(() => {});
  }, [soundOn, inView, reduced]);

  const names = WEDDING_CONFIG.couple.displayNames;

  return (
    <section id="film" className={`v2-film ${reduced ? "v2-film--static" : ""}`} aria-label="Pre-wedding film">
      <div className="v2-film-head">
        <SectionHeader
          eyebrow="Our Pre-Wedding Film"
          title="A little film, made with love"
          subtitle="Some moments are too lovely for a single photograph"
          variant="dark"
        />
      </div>

      <div ref={trackRef} className="v2-film-track">
        <div className="v2-film-stage">
          {/* back layer */}
          <motion.p className="v2-film-word" style={{ x: wordX }} aria-hidden="true">
            {names} · {names}
          </motion.p>

          {/* middle layer */}
          <motion.figure
            className="v2-film-still v2-film-still--a"
            style={{ y: stillAY, rotate: stillARot }}
            aria-hidden="true"
          >
            <img src={film.stills[0]} alt="" loading="lazy" decoding="async" width={480} height={853} />
          </motion.figure>
          <motion.figure
            className="v2-film-still v2-film-still--b"
            style={{ y: stillBY, rotate: stillBRot }}
            aria-hidden="true"
          >
            <img src={film.stills[1]} alt="" loading="lazy" decoding="async" width={480} height={853} />
          </motion.figure>

          {/* front layer */}
          <div className="v2-film-center">
            <motion.div
              ref={frameRef}
              className="v2-film-frame"
              style={{
                scale: frameScale,
                rotate: frameRotate,
                borderBottomLeftRadius: frameRadius,
                borderBottomRightRadius: frameRadius,
              }}
            >
              <motion.div className="v2-film-footage" style={{ scale: footageScale, y: footageY }}>
                <video
                  ref={videoRef}
                  className="v2-film-video"
                  src={src ?? undefined}
                  poster={src ? film.poster : undefined}
                  muted
                  playsInline
                  preload={src ? "metadata" : "none"}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onEnded={onEnded}
                  aria-label={`${names} — pre-wedding film`}
                />
              </motion.div>
              <span className="v2-film-frame-line" aria-hidden="true" />

              <div className="v2-film-ui">
                {reduced && !playing ? (
                  <button type="button" className="v2-film-sound" onClick={toggleSound}>
                    <Play size={14} aria-hidden="true" /> Play the film
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`v2-film-sound ${soundOn ? "is-on" : ""}`}
                    onClick={toggleSound}
                    aria-pressed={soundOn}
                  >
                    {soundOn ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
                    {soundOn ? "Sound on" : "Tap for sound"}
                  </button>
                )}
                <div className="v2-film-bar" aria-hidden="true">
                  <motion.i style={{ scaleX: timeline }} />
                </div>
              </div>
            </motion.div>

            <motion.p className="v2-film-caption" style={{ opacity: captionOpacity, y: captionY }}>
              {names} <span aria-hidden="true">·</span> A pre-wedding film
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
};
