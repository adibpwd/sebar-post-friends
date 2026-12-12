import { ArrowRight, Sparkles } from "lucide-react";
import { APP_NAME } from "../brand";
import "./dock.css";

/** Strip tipis di atas semua halaman sesi demo (tinggi 2.5rem = nilai `--banner` di Layout). */
export function DemoBanner() {
  return (
    <div className="sp-banner" role="note">
      <Sparkles className="size-4 shrink-0" aria-hidden />
      <p className="sp-banner-text">
        <strong className="font-semibold">You&rsquo;re exploring a live demo.</strong>
        <span className="hidden md:inline"> Nothing is published to real accounts. Data resets daily.</span>
        <span className="md:hidden"> Nothing is really published.</span>
      </p>
      <span className="sp-banner-chip" title={`Hosted ${APP_NAME} accounts are coming soon`}>
        Sign up
        <span>Coming soon</span>
      </span>
      <a href="/landing/" className="sp-banner-link">
        Back to site <ArrowRight aria-hidden />
      </a>
    </div>
  );
}
