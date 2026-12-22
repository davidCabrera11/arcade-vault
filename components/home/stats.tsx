import { Reveal } from "@/components/reveal";
import { GAMES } from "@/lib/games";

const STATS = [
  { value: String(GAMES.length), unit: "JUEGOS", note: "Y CONTANDO" },
  { value: "MILES", unit: "DE PARTIDAS", note: "JUGADAS CADA DÍA" },
  { value: "GLOBAL", unit: "RANKING", note: "COMPITE CON EL MUNDO" },
];

export function Stats() {
  return (
    <Reveal className="home-stats">
      <div className="stats-inner">
        {STATS.map((s, i) => (
          <div
            key={s.unit}
            className="stat-block"
            style={{ transitionDelay: i * 90 + "ms" }}
          >
            <div className="stat-n neon-yellow">{s.value}</div>
            <div className="stat-u pixel">{s.unit}</div>
            <div className="stat-s">{s.note}</div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
