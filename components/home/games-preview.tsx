import Link from "next/link";
import { SectionHead } from "@/components/home/section-head";
import { Reveal } from "@/components/reveal";
import { GAMES } from "@/lib/games";

export function GamesPreview() {
  return (
    <Reveal className="home-section">
      <SectionHead
        number="02"
        title="JUEGOS DISPONIBLES AHORA"
        color="cyan"
      />
      <div className="mini-rail">
        {GAMES.slice(0, 6).map((g) => (
          <Link key={g.id} href={`/juegos/${g.id}`} className="mini-card">
            <div className="mini-cover">
              <div className={"cover-bg " + g.cover}></div>
            </div>
            <div className="mini-meta">
              <div className="mini-title">{g.title}</div>
              <div className="mini-cat">{g.cat}</div>
            </div>
          </Link>
        ))}
      </div>
      <div style={{ textAlign: "center", marginTop: 24 }}>
        <Link href="/juegos" className="btn lg">
          VER TODOS LOS JUEGOS →
        </Link>
      </div>
    </Reveal>
  );
}
