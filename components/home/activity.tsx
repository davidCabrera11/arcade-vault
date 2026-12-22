import Link from "next/link";
import { SectionHead } from "@/components/home/section-head";
import { Reveal } from "@/components/reveal";
import { RECENT_SCORES, TOP_PLAYERS } from "@/lib/home";

export function Activity() {
  return (
    <Reveal className="home-section">
      <SectionHead number="03" title="ACTIVIDAD EN VIVO" color="yellow" />
      <div className="activity-grid">
        <div className="activity-card">
          <div className="ac-head">
            <div className="ac-title pixel">▸ ÚLTIMAS PUNTUACIONES</div>
          </div>
          <div className="ticker">
            {RECENT_SCORES.map((r, i) => (
              <div
                key={r.player}
                className="tick-row"
                style={{ animationDelay: i * 60 + "ms" }}
              >
                <span className={"tk-p neon-" + r.color}>{r.player}</span>
                <span className="tk-mid">▸ {r.game}</span>
                <span className="tk-s">+{r.score.toLocaleString("es-ES")}</span>
                <span className="tk-t">{r.ago}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="activity-card">
          <div className="ac-head">
            <div className="ac-title pixel neon-magenta">
              ▸ TOP JUGADORES · HOY
            </div>
            <Link href="/salon" className="lb-link">
              VER SALÓN →
            </Link>
          </div>
          <div className="top-list">
            {TOP_PLAYERS.map((p) => (
              <div
                key={p.rank}
                className={"top-row" + (p.rank <= 3 ? ` top${p.rank}` : "")}
              >
                <span className="tp-rk">
                  #{String(p.rank).padStart(2, "0")}
                </span>
                <span className="tp-p">{p.player}</span>
                <span className="tp-s">{p.score.toLocaleString("es-ES")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
