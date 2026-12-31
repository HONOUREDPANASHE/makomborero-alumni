import Image from "next/image";
import { HERO_IMAGE_PATH } from "@/lib/constants";

type HeroProps = {
  onSurvey: () => void;
  onAbout: () => void;
};

export function Hero({ onSurvey, onAbout }: HeroProps) {
  return (
    <section className="relative isolate flex min-h-[72svh] items-center justify-center overflow-hidden md:min-h-[60vh]">
      <Image
        src={HERO_IMAGE_PATH}
        alt="Placeholder landscape photograph. Replace this image with an approved Makomborero community photograph."
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-black/45" />
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 py-16 text-center">
        <h1 className="font-display text-[2.35rem] font-bold uppercase leading-none tracking-tight text-white sm:text-6xl lg:text-7xl">
          Makomborero Alumni Platform
        </h1>
        <p className="mt-4 text-base font-medium tracking-wide text-white/90 sm:text-lg">
          Different journeys. Shared roots.
        </p>
        <div className="mt-8 flex w-full max-w-xl flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onSurvey}
            className="inline-flex h-[52px] items-center justify-center rounded-full bg-olive-deep px-7 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-olive-deep-hover"
          >
            Take the Survey
          </button>
          <button
            type="button"
            onClick={onAbout}
            className="inline-flex h-[52px] items-center justify-center rounded-full border border-white bg-white px-7 text-sm font-bold uppercase tracking-wide text-ink transition-colors hover:bg-grey"
          >
            About the Project
          </button>
        </div>
        <p className="mt-4 text-sm text-white/80">
          Help shape our alumni community in just 2 minutes.
        </p>
      </div>
    </section>
  );
}
