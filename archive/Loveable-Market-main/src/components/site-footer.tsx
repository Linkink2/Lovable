import { Link } from "@tanstack/react-router";

const link =
  "rounded-sm text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 lg:px-6">
        <div>
          <p className="text-sm font-semibold">Maker Row</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link to="/about" className={link}>
                About
              </Link>
            </li>
            <li>
              <Link to="/creators" className={link}>
                Creators
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Support</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link to="/help" className={link}>
                Help &amp; Support
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className={link}>
                Sell on Maker Row
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Legal</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link to="/terms" className={link}>
                Terms &amp; Privacy
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
