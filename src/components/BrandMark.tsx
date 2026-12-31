type BrandMarkProps = {
  className?: string;
  compact?: boolean;
};

export function BrandMark({ className = "", compact = false }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold uppercase tracking-wide text-ink sm:text-xl">
          Makomborero
        </span>
        {compact ? null : (
          <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted sm:text-[0.7rem]">
            Alumni Platform
          </span>
        )}
      </span>
    </span>
  );
}
