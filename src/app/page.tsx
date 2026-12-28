import React from "react";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import { Navbar } from "@/components/portfolio/Navbar";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { SkillsSection } from "@/components/portfolio/SkillsSection";
import { ExperienceSection } from "@/components/portfolio/ExperienceSection";
import { ProjectsSection } from "@/components/portfolio/ProjectsSection";
import { EducationCertsSection } from "@/components/portfolio/EducationCertsSection";
import { JourneySection } from "@/components/portfolio/JourneySection";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { Footer } from "@/components/portfolio/Footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicPortfolioData();

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171126] dark:bg-[#171126] dark:text-[#FFFFFF] transition-colors duration-200">
      <Navbar monogram={data.profile?.shortMonogram || "MS."} />
      <main>
        <HeroSection data={data} />
        <AboutSection data={data} />
        <SkillsSection skills={data.skills} />
        <ExperienceSection experiences={data.experiences} />
        <ProjectsSection projects={data.projects} />
        <EducationCertsSection
          educations={data.educations}
          certifications={data.certifications}
        />
        <JourneySection posts={data.journeyPosts} />
        <ContactSection data={data} />
      </main>
      <Footer data={data} />
    </div>
  );
}
