import { AboutSection } from "@/components/sections/AboutSection";
import { CertificationsSection } from "@/components/sections/CertificationsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { getPortfolioData } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();

  return (
    <main className="min-h-screen bg-[#09090b] text-[#fafafa]">
      <HeroSection profile={data.profile} />
      <AboutSection about={data.about} profile={data.profile} />
      <ExperienceSection experience={data.experience} />
      <SkillsSection skills={data.skills} experience={data.experience} />
      <ProjectsSection projects={data.projects} />
      <CertificationsSection certifications={data.certifications} />
      <EducationSection education={data.education} />
      <ContactSection profile={data.profile} />
    </main>
  );
}
