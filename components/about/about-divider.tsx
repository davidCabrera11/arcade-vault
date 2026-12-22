import { Reveal } from "@/components/reveal";

const PIXELS = 24;

export function AboutDivider() {
  return (
    <Reveal className="about-divider">
      <div className="div-bar"></div>
      <div className="div-pixels">
        {Array.from({ length: PIXELS }, (_, i) => (
          <span key={i} style={{ animationDelay: i * 80 + "ms" }}></span>
        ))}
      </div>
      <div className="div-bar"></div>
    </Reveal>
  );
}
