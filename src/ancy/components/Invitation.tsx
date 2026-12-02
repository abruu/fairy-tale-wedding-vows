import React from "react";
import { NAMES, SITE } from "../config";
import { Corner, Cross } from "./Botanicals";

/** The printed invitation, set as a framed paper card — wording verbatim. */
export const Invitation: React.FC = () => {
  const { brideFamily: bf, groomFamily: gf, invitation: inv, wedding: ev } = SITE;
  const step = (i: number) => ({ "--d": `${i * 0.09}s` }) as React.CSSProperties;
  const showBetrothal = Date.now() < new Date(SITE.betrothal.hideAfter).getTime();

  return (
    <section id="invitation" className="aa-section aa-invite">
      <article className="aa-card" data-reveal="zoom">
        <Corner className="aa-card-corner aa-card-corner--tl" />
        <Corner className="aa-card-corner aa-card-corner--br" />

        <Cross className="aa-card-cross" />

        <p className="aa-card-hosts" data-reveal style={step(1)}>
          {inv.hosts}
        </p>
        <p className="aa-card-addr" data-reveal style={step(2)}>
          {gf.house}, {gf.address}.
        </p>

        <p className="aa-card-body" data-reveal style={step(3)}>
          {inv.body}
        </p>

        <h2 className="aa-card-name aa-script" data-reveal="blur" style={step(4)}>
          {NAMES.first}
        </h2>
        <p className="aa-card-with" data-reveal style={step(5)}>
          with
        </p>
        <h2 className="aa-card-name aa-script" data-reveal="blur" style={step(6)}>
          {NAMES.second}
        </h2>

        <p className="aa-card-son" data-reveal style={step(7)}>
          {bf.relation} {bf.parents}
          <br />
          {bf.house}, {bf.address}
        </p>

        <hr className="aa-card-rule" />

        <p className="aa-eyebrow" data-reveal>
          {inv.blessedLine}
        </p>
        <p className="aa-card-when" data-reveal style={step(1)}>
          {ev.dateLabel}
          <small>{ev.time}</small>
        </p>

        <div className={`aa-card-where ${ev.lunch ? "" : "aa-card-where--one"}`} data-reveal style={step(2)}>
          <div>
            <p className="aa-eyebrow">Venue</p>
            <p>{ev.venue}</p>
          </div>
          {ev.lunch && (
            <div>
              <p className="aa-eyebrow">Lunch</p>
              <p>{ev.lunch}</p>
            </div>
          )}
        </div>

        {showBetrothal && (
          <aside className="aa-card-note" data-reveal style={step(3)} aria-label={SITE.betrothal.title}>
            <p className="aa-eyebrow">{SITE.betrothal.title}</p>
            <p>
              {SITE.betrothal.dateLabel} · {SITE.betrothal.time}
            </p>
            <p>{SITE.betrothal.venue}</p>
          </aside>
        )}
      </article>
    </section>
  );
};
