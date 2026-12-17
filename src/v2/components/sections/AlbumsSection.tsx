import React, { useState } from "react";
import { WEDDING_CONFIG } from "@/config/dates";
import { Camera } from "lucide-react";
import { SectionHeader } from "../shared/SectionHeader";
import { Lightbox } from "../shared/Lightbox";
import { GalleryItem, GALLERY_HEIGHTS } from "./GallerySection";

type AlbumKey = "betrothal" | "wedding";

const TABS: { key: AlbumKey; label: string }[] = [
  { key: "betrothal", label: "The Betrothal" },
  { key: "wedding", label: "The Wedding" },
];

/**
 * Post-wedding photo albums — one tab per ceremony. A tab with no photos yet
 * says they are coming rather than showing an empty grid.
 */
export const AlbumsSection: React.FC = () => {
  const { albums } = WEDDING_CONFIG;
  const [tab, setTab] = useState<AlbumKey>("wedding");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const images = albums[tab];

  return (
    <section
      id="albums"
      style={{
        position: "relative",
        background: "var(--v2-ink)",
        padding: "clamp(5rem, 12vh, 8rem) 1.5rem",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "relative", zIndex: 2, maxWidth: "72rem", margin: "0 auto" }}>
        <SectionHeader
          eyebrow="Wedding Album"
          title="Our Big Days"
          subtitle="The betrothal and the wedding, as you saw them with us"
          variant="dark"
        />

        <div className="v2-album-tabs" role="tablist" aria-label="Photo albums">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`album-tab-${key}`}
              aria-selected={tab === key}
              aria-controls="album-panel"
              className={`v2-album-tab ${tab === key ? "is-active" : ""}`}
              onClick={() => setTab(key)}
            >
              {label}
              {albums[key].length > 0 && <span>{albums[key].length}</span>}
            </button>
          ))}
        </div>

        <div id="album-panel" role="tabpanel" aria-labelledby={`album-tab-${tab}`}>
          {images.length > 0 ? (
            <div className="v2-gallery-masonry" key={tab} style={{ marginTop: "2.5rem" }}>
              {images.map((img, i) => (
                <GalleryItem
                  key={img.src}
                  src={img.src}
                  alt={img.alt}
                  height={GALLERY_HEIGHTS[i % GALLERY_HEIGHTS.length]}
                  index={i}
                  onClick={() => {
                    setLightboxIndex(i);
                    setLightboxOpen(true);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="v2-album-soon">
              <Camera size={26} strokeWidth={1.4} aria-hidden="true" />
              <h3>Photos coming soon</h3>
              <p>{albums.comingSoon}</p>
            </div>
          )}
        </div>
      </div>

      <Lightbox
        images={images}
        index={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={setLightboxIndex}
      />
    </section>
  );
};
