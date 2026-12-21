import { CinematicHud } from "@/components/layout/CinematicHud";
import { AboutSection } from "@/components/sections/AboutSection";
import { CertificationsSection } from "@/components/sections/CertificationsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { CinematicBackdrop } from "@/components/ui/CinematicBackdrop";
import { PageIntroReveal } from "@/components/ui/PageIntroReveal";
import { PullCord } from "@/components/ui/PullCord";
import { getPortfolioData } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();

  return (
    <>
      <PageIntroReveal />
      <CinematicBackdrop />
      <PullCord />
      <CinematicHud />

      <main className="relative z-10 min-h-screen text-[var(--fg)]">
        <HeroSection profile={data.profile} />
        <AboutSection about={data.about} profile={data.profile} />
        <ExperienceSection
          experience={data.experience}
          profile={data.profile}
        />
        <SkillsSection skills={data.skills} experience={data.experience} />
        <ProjectsSection projects={data.projects} />
        <CertificationsSection certifications={data.certifications} />
        <EducationSection education={data.education} />
        <ContactSection profile={data.profile} />
      </main>
    </>
  );
}
