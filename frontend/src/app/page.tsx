"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCurrentDoctor } from "@/lib/api-client";
import { MoonIcon, SunIcon } from "@/components/layout/rail-icons";
import { useT } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/cn";

/**
 * Public Landing page, redesigned from the day/night landing mockup: serif
 * RadAssist wordmark, one-line tagline, two CTAs, and a framed radiograph
 * with a sweeping scan line. Styling lives in src/styles/landing.css and its
 * palette in the --landing-* tokens.
 *
 * The earlier landing content is kept below the fold as the sections the nav
 * links scroll to: the pipeline strip is "How it works", the cited-sentence
 * proof card is "Evidence". The proof card is still a static illustrative
 * example (there is no logged-out report to show), styled the way a real
 * cited sentence would look, not a fabricated live claim.
 *
 * The language and theme switches sit in this page's header, as the mockup
 * draws them; GlobalControls hides its fixed corner copy on this route so
 * there is only one of each. Auth-state logic is unchanged: if already
 * authenticated the CTAs point at the dashboard rather than forcing a redirect.
 */
export default function LandingPage() {
  const { t, lang, setLang } = useT();
  const { theme, setTheme } = useTheme();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    getCurrentDoctor()
      .then((doctor) => setIsAuthenticated(!!doctor))
      .catch(() => setIsAuthenticated(false));
  }, []);

  const primaryHref = isAuthenticated ? "/dashboard" : "/login";
  const primaryLabel = isAuthenticated ? t("landing.ctaDashboard") : t("landing.ctaSignIn");

  // Product names (BiomedCLIP, ChromaDB) are never translated; the rest are.
  const pipelineStages = [
    t("landing.stageChestXray"),
    t("landing.stagePhi"),
    "BiomedCLIP",
    "ChromaDB",
    t("landing.stageSimilar"),
    t("landing.stageAiDraft"),
    t("landing.stageReview"),
  ];

  return (
    <div className="ld">
      <div className="ld-wrap">
        <header className="ld-header">
          <Link href="/" className="ld-logo" aria-label="RadAssist">
            <span className="ld-logo-dot" aria-hidden />
            RadAssist
          </Link>

          <nav className="ld-nav" aria-label="RadAssist">
            <a href="#how-it-works">{t("landing.navHowItWorks")}</a>
            <a href="#evidence">{t("landing.navEvidence")}</a>
            <a href="#privacy">{t("landing.navPrivacy")}</a>
          </nav>

          <div className="ld-controls">
            <span className="ld-seg" role="group" aria-label={t("lang.label")}>
              <button type="button" onClick={() => setLang("en")} aria-pressed={lang === "en"}>
                EN
              </button>
              <button type="button" className="ld-bn" onClick={() => setLang("bn")} aria-pressed={lang === "bn"}>
                বাংলা
              </button>
            </span>
            <span className="ld-seg" role="group" aria-label={t("theme.label")}>
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-pressed={theme === "light"}
                aria-label={t("theme.light")}
                title={t("theme.light")}
              >
                <SunIcon />
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-pressed={theme === "dark"}
                aria-label={t("theme.dark")}
                title={t("theme.dark")}
              >
                <MoonIcon />
              </button>
            </span>
            <Link href={primaryHref} className="ld-nav-cta">
              {isAuthenticated ? t("landing.headerCtaDashboard") : t("landing.headerCtaSignIn")}
            </Link>
          </div>
        </header>

        <main className="ld-hero">
          <div>
            <span className="ld-eyebrow">{t("landing.eyebrow")}</span>
            <h1 className="ld-wordmark">RadAssist</h1>
            <p className="ld-tagline">{t("landing.heroTitle")}</p>
            <div className="ld-ctas">
              <Link href={primaryHref} className="ld-btn ld-btn-primary">
                {primaryLabel} <span aria-hidden>→</span>
              </Link>
              <a href="#how-it-works" className="ld-btn ld-btn-ghost">
                {t("landing.ctaHowItWorks")}
              </a>
            </div>
          </div>

          <div className="ld-card">
            <div className="ld-film">
              {/* eslint-disable-next-line @next/next/no-img-element -- static decorative asset, no optimisation needed */}
              <img src="/landing/chest-xray.jpg" alt={t("landing.xrayAlt")} />
              <span className="ld-scan" aria-hidden />
              <span className="ld-bracket tl" aria-hidden />
              <span className="ld-bracket tr" aria-hidden />
              <span className="ld-bracket bl" aria-hidden />
              <span className="ld-bracket br" aria-hidden />
            </div>
          </div>
        </main>

        <p className="ld-disclaimer">{t("landing.disclaimer")}</p>
      </div>

      <section id="how-it-works" className="ld-section">
        <div className="ld-wrap">
          <p className="ld-section-eyebrow">{t("landing.navHowItWorks")}</p>
          <h2>{t("landing.pipelineTitle")}</h2>
          <p className="ld-section-lede">{t("landing.heroSubtitle")}</p>
          <ol className="ld-stages">
            {pipelineStages.map((stage, i) => (
              <li key={stage} className={cn("ld-stage", i === pipelineStages.length - 1 && "is-last")}>
                {stage}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="evidence" className="ld-section">
        <div className="ld-wrap">
          <p className="ld-section-eyebrow">{t("landing.navEvidence")}</p>
          <h2>{t("landing.evidenceTitle")}</h2>
          <div className="ld-proof">
            <span className="ld-proof-tag">{t("landing.aiDraft")}</span>
            <p className="ld-proof-text">
              <u>{t("landing.proofPhrase1")}</u>
              <sup>1,3</sup>
              {t("landing.proofConnective")}
              <u>{t("landing.proofPhrase2")}</u>
              <sup>1,2,3</sup>.
            </p>
            <div className="ld-proof-cases">
              <span>CXR-2117 · 97.4%</span>
              <span>CXR-0884 · 95.9%</span>
              <span>CXR-3390 · 94.2%</span>
            </div>
            <p className="ld-proof-trace">{t("landing.proofTrace")}</p>
          </div>
        </div>
      </section>

      <section id="privacy" className="ld-section">
        <div className="ld-wrap">
          <p className="ld-section-eyebrow">{t("landing.navPrivacy")}</p>
          <h2>{t("landing.privacyTitle")}</h2>
          <p className="ld-section-lede">{t("landing.privacyBody")}</p>
          <p className="ld-section-lede">{t("landing.neverFinalized")}</p>
        </div>
      </section>

      <footer className="ld-footer">
        <div className="ld-wrap">
          {t("landing.footer")}
          <br />
          Brac University · Department of Computer Science and Engineering
        </div>
      </footer>
    </div>
  );
}
