import Link from "next/link";
import { SectionHead } from "@/components/home/section-head";
import { Reveal } from "@/components/reveal";
import { FAQ, PLAN_PERKS } from "@/lib/home";

export function Pricing() {
  return (
    <Reveal className="home-section">
      <SectionHead number="04" title="PRECIOS" color="green" />
      <div className="pricing-grid">
        <div className="price-card">
          <div className="pc-label pixel">PLAN ÚNICO</div>
          <div className="pc-name pixel">JUGADOR VAULT</div>
          <div className="pc-amount">
            <span className="pc-amount-n">$0</span>
            <span className="pc-amount-u">/ SIEMPRE</span>
          </div>
          <div className="pc-tag">SIN TRUCOS · SIN LETRA PEQUEÑA</div>
          <ul className="pc-list">
            {PLAN_PERKS.map((perk) => (
              <li key={perk}>✔ {perk}</li>
            ))}
          </ul>
          <Link
            href="/login?tab=crear"
            className="btn xl pulse"
            style={{ width: "100%", textAlign: "center" }}
          >
            EMPEZAR GRATIS →
          </Link>
          <div className="pc-foot">No pedimos tarjeta. Nunca lo haremos.</div>
          <div className="pc-stamp pixel">
            FREE
            <br />
            PLAY
          </div>
        </div>

        <div className="pricing-faq">
          {FAQ.map((item) => (
            <div key={item.question} className="faq-item">
              <div className="faq-q pixel">{item.question}</div>
              <div className="faq-a">{item.answer}</div>
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
