export interface SocialLinks {
  linkedin?: string;
  github?: string;
  facebook?: string;
  instagram?: string;
  email?: string;
}

export interface Profile {
  name: string;
  displayName: string;
  title: string;
  greeting: string;
  introLines: string[];
  profilePhotoUrl?: string;
  photoUrl: string;
  resumeUrl: string;
  socialLinks: SocialLinks;
}

export interface About {
  bio: string;
  imageUrl: string;
  personalDetails: {
    email?: string;
    degree?: string;
    city?: string;
  };
}

export interface Skills {
  technical: string[];
  additional: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  duration: string;
  locations?: string[];
  description: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  year: string;
  details?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
  credentialUrl?: string;
  imageUrl?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  liveLink?: string;
  githubLink?: string;
  role?: string;
  techStack?: string[];
  resolvedScreenshots: string[];
}

export interface PortfolioData {
  profile: Profile;
  about: About;
  skills: Skills;
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  projects: ProjectItem[];
}
