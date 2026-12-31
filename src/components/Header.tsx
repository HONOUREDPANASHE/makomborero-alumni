import { BrandMark } from "./BrandMark";

type HeaderProps = {
  variant?: "landing" | "survey";
  onAbout?: () => void;
  onSurvey?: () => void;
  onHome?: () => void;
};

export function Header({
  variant = "landing",
  onAbout,
  onSurvey,
  onHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white">
      <div className="h-1 bg-olive" />
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 ${
          variant === "survey" ? "h-14" : "min-h-14 py-3"
        }`}
      >
        <button type="button" onClick={onHome} className="min-w-0 rounded-md text-left">
          <BrandMark compact={variant === "survey"} />
        </button>
        {variant === "landing" ? (
          <nav className="flex shrink-0 items-center gap-3 sm:gap-6" aria-label="Primary">
            <button
              type="button"
              onClick={onAbout}
              className="whitespace-nowrap text-xs font-semibold text-ink transition-colors hover:text-olive-deep sm:text-sm"
            >
              About the Project
            </button>
            <button
              type="button"
              onClick={onSurvey}
              className="whitespace-nowrap text-xs font-semibold text-ink transition-colors hover:text-olive-deep sm:text-sm"
            >
              Stay Connected
            </button>
          </nav>
        ) : (
          <button
            type="button"
            onClick={onHome}
            className="text-sm font-semibold text-ink transition-colors hover:text-olive-deep"
          >
            Home
          </button>
        )}
      </div>
    </header>
  );
}
