import { OFFICIAL_SITE_URL } from "@/lib/constants";
import { BrandMark } from "./BrandMark";

type FooterProps = {
  contactEmail: string | null;
};

export function Footer({ contactEmail }: FooterProps) {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div>
          <BrandMark compact />
          <p className="mt-3 text-sm text-muted">Built by alumni, for alumni.</p>
        </div>
        <div className="max-w-md text-sm leading-6 text-muted" id="privacy">
          <p>
            Your details will only be used for the Makomborero Alumni Platform and
            related communications. We will never sell your information. You can
            request to update or delete your details at any time.
          </p>
          {contactEmail ? (
            <p className="mt-2">
              Privacy inquiries:{" "}
              <a
                className="font-semibold text-olive-deep underline-offset-2 hover:underline"
                href={`mailto:${contactEmail}`}
              >
                {contactEmail}
              </a>
            </p>
          ) : null}
          <p className="mt-2">
            <a
              className="font-semibold text-olive-deep underline-offset-2 hover:underline"
              href={OFFICIAL_SITE_URL}
              target="_blank"
              rel="noreferrer"
            >
              Official Makomborero website
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
