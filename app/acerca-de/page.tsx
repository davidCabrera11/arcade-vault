import type { Metadata } from "next";
import { AboutHero } from "@/components/about/about-hero";

export const metadata: Metadata = {
  title: "Acerca de",
};

export default function AboutPage() {
  return (
    <div className="about fade-in">
      <AboutHero />
    </div>
  );
}
