import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";

export default function HomePage() {
  return (
    <div className="home fade-in">
      <Hero />
      <Features />
    </div>
  );
}
