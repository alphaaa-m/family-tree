// Core person record as stored in family-tree.json
export interface PersonRecord {
  id: string;
  name: string;
  father: string | null;
  sons: string[];
  profileImage: string;
  dateOfBirth: string;
  dateOfDeath: string;
  birthPlace: string;
  deathPlace: string;
  biography: string;
  notes: string;
  occupation: string;
  branch: string;
  phone: string;
  email: string;
}

export interface FamilyTreeMetadata {
  version: string;
  updatedAt?: string;
  [key: string]: string | number | boolean | undefined;
}

// Raw JSON file structure
export interface FamilyTreeJSON {
  metadata?: FamilyTreeMetadata;
  people: Record<string, PersonRecord>;
  rootId: string;
}

// Enriched runtime representation used by the UI
export interface FamilyMember {
  id: string;
  name: string;
  fatherId: string | null;
  father?: string | null;
  sons: string[];
  profileImage: string;
  image: string;
  dateOfBirth: string;
  dob: string;
  dateOfDeath: string;
  dod: string;
  birthPlace: string;
  deathPlace: string;
  biography: string;
  notes: string;
  occupation: string;
  branch: string;
  phone: string;
  email: string;
  generation: number;
}

export interface TreeStats {
  totalMembers: number;
  totalGenerations: number;
  totalBranches: number;
  oldestAncestor: FamilyMember | null;
  largestBranch: string | null;
  recentlyAdded: FamilyMember[];
}
