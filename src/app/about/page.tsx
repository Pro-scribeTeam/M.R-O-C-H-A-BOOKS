import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { EyebrowBadge } from "@/components/ui/EyebrowBadge";
import Footer from "@/components/sections/Footer";

export const metadata: Metadata = {
  title: "About the Author | M.R. Ocha — OCHA Books",
  description:
    "M.R. Ocha, author of The Bear's Aggression: born in Detroit, U.S. Army Field Artillery and Special Weapons veteran, 23 years living across Europe.",
};

const facts = [
  { label: "Born", value: "Detroit, 1959" },
  { label: "Served", value: "U.S. Army" },
  { label: "Lives", value: "Lake Geneva, WI" },
];

export default function AboutPage() {
  return (
    <>
      <main className="relative min-h-screen bg-zinc-950 px-6 pb-24 pt-10 md:px-8 md:pb-32">
        {/* Ambient glow */}
        <div
          className="pointer-events-none fixed inset-0 opacity-20"
          style={{
            background:
              "radial-gradient(700px circle at 20% 10%, rgba(185,28,28,0.25), transparent 70%)",
          }}
        />

        <div className="relative mx-auto max-w-[1100px]">
          <nav className="flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
            >
              <ArrowLeft size={16} weight="bold" /> Back to the book
            </Link>
            <span className="font-mono text-sm font-semibold uppercase tracking-[0.2em] text-white">
              OCHA <span className="text-accent-2">Books</span>
            </span>
          </nav>

          <div className="mt-16 md:mt-24">
            <EyebrowBadge dark>About the Author</EyebrowBadge>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-tighter text-white md:text-6xl">
              M.R. Ocha
            </h1>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-[2fr_1fr]">
            <article className="card-surface-dark space-y-6 p-7 md:p-10">
              <p className="text-lg leading-relaxed text-white/75">
                <span className="font-semibold text-white">M.R. Ocha</span>, born March 2, 1959,
                in Detroit, Michigan, grew up surrounded by the grit and rhythm of urban life,
                raised by his devoted mother Stella and his father William, a hardworking auto
                industry laborer. Determined to forge a path beyond factory walls, he enlisted in
                the U.S. Army at 18 on April 10, 1977, discovering his calling during Field
                Artillery training at Ft. Sill, Oklahoma. Stationed in Germany at Pinder Barracks
                in Zirndorf, he embraced the discipline, challenge, and brotherhood of military
                life, earning recognition for his dedication and eventually serving in the Special
                Weapons program as a custodian agent responsible for nuclear deployment
                operations, where rigorous fieldwork and high-stakes training sharpened his skills
                and sense of duty.
              </p>
              <p className="text-lg leading-relaxed text-white/75">
                After completing his service, Martin chose to remain in Europe, spending 23 years
                living and working across 10 countries while immersing himself in diverse cultures
                and becoming fluent in German and Sicilian. These experiences deeply shaped his
                worldview and now serve as the backdrop for his writing, where he captures both
                the beauty and hardships of the human journey. His stories reflect a profound
                respect for the military and the sacrifices of those who serve, while celebrating
                exploration and resilience. Now settled in Lake Geneva, Wisconsin, for the past 25
                years, Martin continues to draw inspiration from his extraordinary life,
                transforming his memories into compelling narratives for readers to treasure.
              </p>
            </article>

            <aside className="card-surface-dark flex flex-col justify-between gap-10 p-7">
              <div className="grid grid-cols-1 gap-6">
                {facts.map((f) => (
                  <div key={f.label}>
                    <p className="text-[10px] uppercase tracking-wider text-white/40">{f.label}</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-accent-2">{f.value}</p>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-white/40">His novel</p>
                <p className="mt-2 text-xl font-semibold tracking-tight text-white">
                  The Bear&apos;s Aggression
                </p>
                <Link
                  href="/order"
                  className="mt-5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-accent-2 transition hover:text-white"
                >
                  Get the book <ArrowUpRight size={14} weight="bold" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
