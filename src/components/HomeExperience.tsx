"use client";

import { useState } from "react";
import { AlumniForm } from "./AlumniForm";
import { Confirmation } from "./Confirmation";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { PlatformIntro } from "./PlatformIntro";

type View = "landing" | "survey" | "success";

type HomeExperienceProps = {
  contactEmail: string | null;
};

export function HomeExperience({ contactEmail }: HomeExperienceProps) {
  const [view, setView] = useState<View>("landing");

  function goHome() {
    setView("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goSurvey() {
    setView("survey");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goAbout() {
    if (view !== "landing") {
      setView("landing");
      window.setTimeout(() => {
        document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      return;
    }
    document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="flex min-h-full flex-col">
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <Header
        variant={view === "landing" ? "landing" : "survey"}
        onAbout={goAbout}
        onSurvey={goSurvey}
        onHome={goHome}
      />
      <main id="content" className="flex-1 scroll-mt-24">
        {view === "landing" ? (
          <>
            <Hero onSurvey={goSurvey} onAbout={goAbout} />
            <PlatformIntro onSurvey={goSurvey} />
          </>
        ) : null}
        <div className={view === "survey" ? "block" : "hidden"}>
          <AlumniForm
            contactEmail={contactEmail}
            active={view === "survey"}
            onSuccess={() => {
              setView("success");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
        {view === "success" ? <Confirmation onHome={goHome} /> : null}
      </main>
      {view === "landing" ? <Footer contactEmail={contactEmail} /> : null}
    </div>
  );
}
