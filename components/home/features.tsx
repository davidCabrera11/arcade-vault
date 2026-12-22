import { FeatureIcon } from "@/components/home/feature-icon";
import { SectionHead } from "@/components/home/section-head";
import { Reveal } from "@/components/reveal";
import { FEATURES } from "@/lib/home";

export function Features() {
  return (
    <Reveal className="home-section">
      <SectionHead
        number="01"
        title="¿POR QUÉ ARCADE VAULT?"
        color="magenta"
      />
      <div className="feature-grid">
        {FEATURES.map((f, i) => (
          <div
            key={f.icon}
            className={"feature-card " + f.color}
            style={{ transitionDelay: i * 80 + "ms" }}
          >
            <FeatureIcon kind={f.icon} />
            <div className="ft-title pixel">{f.title}</div>
            <div className="ft-desc">{f.desc}</div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
