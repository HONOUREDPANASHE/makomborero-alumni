import { Compass, HeartHandshake, Sprout, Users } from "lucide-react";

const FEATURES = [
  {
    title: "Reconnect with alumni",
    description: "Find old classmates and build relationships across graduating classes.",
    icon: Users,
  },
  {
    title: "Discover opportunities",
    description: "Share jobs, internships, scholarships and career opportunities.",
    icon: Compass,
  },
  {
    title: "Mentorship and growth",
    description: "Learn from fellow alumni, find mentors and support the next generation.",
    icon: Sprout,
  },
  {
    title: "A stronger community",
    description: "Stay informed, attend events and find meaningful ways to give back.",
    icon: HeartHandshake,
  },
];

type PlatformIntroProps = {
  onSurvey: () => void;
};

export function PlatformIntro({ onSurvey }: PlatformIntroProps) {
  return (
    <section id="about" className="scroll-mt-24 bg-white px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink sm:text-5xl">
          Once a Mako, always a Mako
        </h2>
        <div className="mt-6 max-w-3xl space-y-4 text-base leading-7 text-muted">
          <p>
            Graduation may have taken us in different directions, but our Makomborero
            roots connect us.
          </p>
          <p>
            We&apos;re a team of alumni building a platform that brings our community
            together, wherever life has taken us. A place to reconnect, discover
            opportunities, share experiences and support one another.
          </p>
        </div>

        <h3 className="mt-12 font-display text-3xl font-bold uppercase tracking-tight text-ink">
          What we&apos;re building
        </h3>
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <li key={feature.title}>
                <Icon className="h-5 w-5 text-olive-deep" aria-hidden="true" />
                <h4 className="mt-3 text-base font-bold text-ink">{feature.title}</h4>
                <p className="mt-2 text-sm leading-6 text-muted">{feature.description}</p>
              </li>
            );
          })}
        </ul>

        <div className="mt-14 border-t border-line pt-10">
          <p className="font-display text-3xl font-bold uppercase tracking-tight text-ink">
            Help us build a platform for you.
          </p>
          <button
            type="button"
            onClick={onSurvey}
            className="mt-5 inline-flex h-[52px] items-center justify-center rounded-full bg-olive-deep px-7 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-olive-deep-hover"
          >
            Take the Survey
          </button>
        </div>
      </div>
    </section>
  );
}
