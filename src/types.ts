export type SkillColor = "blue" | "red" | "violet" | "green" | "cyan";

export interface Experience {
  title: string;
  company: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface Education {
  college: string;
  major: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface Project {
  title: string;
  url: string;
  description: string;
}

export interface Skill {
  name: string;
  color: SkillColor;
}

export type SectionKey = "experience" | "education" | "projects" | "skills";

export interface SectionItemMap {
  experience: Experience;
  education: Education;
  projects: Project;
  skills: Skill;
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
}

export interface ApiUser {
  id: string;
  name: string | null;
  username: string | null;
  gh_username: string | null;
  email: string;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SiteRecord {
  id: string;
  name: string | null;
  description: string | null;
  logo: string | null;
  font: string;
  image: string | null;
  imageBlurhash: string | null;
  subdomain: string | null;
  customDomain: string | null;
  first_name: string | null;
  last_name: string | null;
  headline: string | null;
  location: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  linkedin: string | null;
  github: string | null;
  experience: Experience[] | null;
  education: Education[] | null;
  projects: Project[] | null;
  skills: Skill[] | null;
  google_tag: string | null;
  inspectlet: string | null;
  message404: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string | null;
}

export interface CreateSiteInput {
  name: string;
  subdomain: string;
  description?: string;
}

export interface UpdateSiteInput {
  name?: string | null;
  description?: string | null;
  subdomain?: string | null;
  customDomain?: string | null;
  font?: string;
  first_name?: string | null;
  last_name?: string | null;
  headline?: string | null;
  location?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  linkedin?: string | null;
  github?: string | null;
  google_tag?: string | null;
  inspectlet?: string | null;
  message404?: string | null;
}

export type ReorderInput =
  | { fromIndex: number; toIndex: number }
  | { order: number[] };

export interface SectionListResponse<T> {
  section: SectionKey;
  items: T[];
}

export interface SectionMutateResponse<T> {
  section: SectionKey;
  index: number;
  item?: T;
  removed?: T;
  items: T[];
}
