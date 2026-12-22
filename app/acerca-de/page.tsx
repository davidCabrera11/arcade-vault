import type { Metadata } from "next";
import { AboutDivider } from "@/components/about/about-divider";
import { AboutHero } from "@/components/about/about-hero";
import { Contact } from "@/components/about/contact";

export const metadata: Metadata = {
  title: "Acerca de",
};

export default function AboutPage() {
  return (
    <div className="about fade-in">
      <AboutHero />
      <AboutDivider />
      <Contact />
    </div>
  );
}
