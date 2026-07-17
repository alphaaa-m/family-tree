import { create } from 'zustand';
import { FamilyMember, FamilyTreeJSON, PersonRecord } from '../types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function computeChildrenIndex(members: FamilyMember[]): Map<string, string[]> {
  const childrenIndex = new Map<string, string[]>();
  for (const member of members) {
    if (!member.fatherId) continue;
    const existing = childrenIndex.get(member.fatherId) ?? [];
    existing.push(member.id);
    childrenIndex.set(member.fatherId, existing);
  }
  return childrenIndex;
}

/** Compute generation for every member via BFS from the root. */
function computeGenerations(
  rootId: string,
  childrenIndex: Map<string, string[]>,
): Map<string, number> {
  const genMap = new Map<string, number>();
  const queue: Array<{ id: string; gen: number }> = [{ id: rootId, gen: 1 }];
  while (queue.length > 0) {
    const { id, gen } = queue.shift()!;
    if (genMap.has(id)) continue;
    genMap.set(id, gen);
    const children = childrenIndex.get(id) ?? [];
    for (const childId of children) {
      queue.push({ id: childId, gen: gen + 1 });
    }
  }
  return genMap;
}

function buildDerivedState(members: FamilyMember[], rootId: string): {
  members: FamilyMember[];
  membersMap: Map<string, FamilyMember>;
  childrenIndex: Map<string, string[]>;
  metadata: FamilyTreeJSON['metadata'] | null;
  rootId: string;
} {
  const childrenIndex = computeChildrenIndex(members);
  const generations = computeGenerations(rootId, childrenIndex);
  const membersMap = new Map<string, FamilyMember>();

  const normalizedMembers = members.map((member) => {
    const sons = childrenIndex.get(member.id) ?? [];
    const normalized: FamilyMember = {
      ...member,
      father: member.fatherId,
      sons,
      profileImage: member.profileImage || member.image || '',
      image: member.image || member.profileImage || '',
      dateOfBirth: member.dateOfBirth || member.dob || '',
      dob: member.dob || member.dateOfBirth || '',
      dateOfDeath: member.dateOfDeath || member.dod || '',
      dod: member.dod || member.dateOfDeath || '',
      birthPlace: member.birthPlace || '',
      deathPlace: member.deathPlace || '',
      biography: member.biography || '',
      generation: generations.get(member.id) ?? 0,
    };
    membersMap.set(normalized.id, normalized);
    return normalized;
  });

  return {
    members: normalizedMembers,
    membersMap,
    childrenIndex,
    metadata: null,
    rootId,
  };
}

/** Transform raw JSON into enriched FamilyMember array + O(1) lookup map. */
function buildMembersFromJSON(data: FamilyTreeJSON): {
  members: FamilyMember[];
  membersMap: Map<string, FamilyMember>;
  childrenIndex: Map<string, string[]>;
  metadata: FamilyTreeJSON['metadata'] | null;
  rootId: string;
} {
  const { people, rootId, metadata } = data;
  const members: FamilyMember[] = Object.values(people).map((person) => ({
    id: person.id,
    name: person.name,
    fatherId: person.father,
    father: person.father,
    sons: person.sons ?? [],
    profileImage: person.profileImage ?? '',
    image: person.profileImage ?? '',
    dateOfBirth: person.dateOfBirth ?? '',
    dob: person.dateOfBirth ?? '',
    dateOfDeath: person.dateOfDeath ?? '',
    dod: person.dateOfDeath ?? '',
    birthPlace: person.birthPlace ?? '',
    deathPlace: person.deathPlace ?? '',
    biography: person.biography ?? '',
    notes: person.notes ?? '',
    occupation: person.occupation ?? '',
    branch: person.branch ?? '',
    phone: person.phone ?? '',
    email: person.email ?? '',
    generation: 0,
  }));

  const derived = buildDerivedState(members, rootId);
  return { ...derived, metadata };
}

/** Serialise current in-memory members back to the original JSON format. */
function membersToJSON(
  members: FamilyMember[],
  rootId: string,
  metadata: FamilyTreeJSON['metadata'] | null,
): FamilyTreeJSON {
  const people: Record<string, PersonRecord> = {};
  for (const m of members) {
    people[m.id] = {
      id: m.id,
      name: m.name,
      father: m.fatherId ?? null,
      sons: m.sons ?? [],
      profileImage: m.profileImage || m.image || '',
      dateOfBirth: m.dateOfBirth || m.dob || '',
      dateOfDeath: m.dateOfDeath || m.dod || '',
      birthPlace: m.birthPlace || '',
      deathPlace: m.deathPlace || '',
      biography: m.biography || '',
      notes: m.notes || '',
      occupation: m.occupation || '',
      branch: m.branch || '',
      phone: m.phone || '',
      email: m.email || '',
    };
  }
  return metadata ? { metadata, people, rootId } : { people, rootId };
}

// ---------------------------------------------------------------------------
// Store interface
// ---------------------------------------------------------------------------

interface FamilyStore {
  // Data
  members: FamilyMember[];
  membersMap: Map<string, FamilyMember>;
  childrenIndex: Map<string, string[]>;
  rootId: string;
  metadata: FamilyTreeJSON['metadata'] | null;
  expandedNodes: Set<string>;
  // UI state
  isLoading: boolean;
  error: string | null;
  selectedMemberId: string | null;
  searchQuery: string;

  // Actions
  fetchMembers: () => Promise<void>;
  setSelectedMember: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  toggleExpandedNode: (id: string) => void;
  addMember: (member: FamilyMember) => void;
  updateMember: (member: FamilyMember) => void;
  deleteMember: (id: string) => void;
  importData: (rawJson: unknown) => boolean;
  exportData: () => FamilyTreeJSON;

  // Derived state (O(1) via map/index)
  getMemberById: (id: string) => FamilyMember | undefined;
  getChildren: (id: string) => FamilyMember[];
  getFilteredMembers: () => FamilyMember[];
}

// ---------------------------------------------------------------------------
// Store implementation
// ---------------------------------------------------------------------------

export const useFamilyStore = create<FamilyStore>((set, get) => ({
  members: [],
  membersMap: new Map(),
  childrenIndex: new Map(),
  rootId: '',
  metadata: null,
  expandedNodes: new Set(),
  isLoading: false,
  error: null,
  selectedMemberId: null,
  searchQuery: '',

  fetchMembers: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('/data/family-tree.json');
      if (!response.ok) throw new Error('Failed to load family tree data');
      const raw: FamilyTreeJSON = await response.json();
      const { members, membersMap, childrenIndex, metadata, rootId } =
        buildMembersFromJSON(raw);
      set({ members, membersMap, childrenIndex, metadata, rootId, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  setSelectedMember: (id) => set({ selectedMemberId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  toggleExpandedNode: (id) =>
    set((state) => {
      const expandedNodes = new Set(state.expandedNodes);
      if (expandedNodes.has(id)) {
        expandedNodes.delete(id);
      } else {
        expandedNodes.add(id);
      }
      return { expandedNodes };
    }),

  addMember: (member) =>
    set((state) => {
      const nextMembers = [...state.members, member];
      const { members, membersMap, childrenIndex, metadata, rootId } =
        buildDerivedState(nextMembers, state.rootId);
      return { members, membersMap, childrenIndex, metadata, rootId };
    }),

  updateMember: (updated) =>
    set((state) => {
      const nextMembers = state.members.map((member) =>
        member.id === updated.id ? updated : member,
      );
      const { members, membersMap, childrenIndex, metadata, rootId } =
        buildDerivedState(nextMembers, state.rootId);
      return { members, membersMap, childrenIndex, metadata, rootId };
    }),

  deleteMember: (id) =>
    set((state) => {
      const nextMembers = state.members
        .filter((member) => member.id !== id)
        .map((member) =>
          member.fatherId === id
            ? { ...member, fatherId: null, father: null }
            : member,
        );
      const { members, membersMap, childrenIndex, metadata, rootId } =
        buildDerivedState(nextMembers, state.rootId);
      return { members, membersMap, childrenIndex, metadata, rootId };
    }),

  importData: (rawJson) => {
    try {
      const data = rawJson as Partial<FamilyTreeJSON>;
      if (
        !data ||
        typeof data !== 'object' ||
        typeof data.rootId !== 'string' ||
        !data.people ||
        typeof data.people !== 'object'
      ) {
        return false;
      }

      const { members, membersMap, childrenIndex, metadata, rootId } =
        buildMembersFromJSON(data as FamilyTreeJSON);
      set({ members, membersMap, childrenIndex, metadata, rootId });
      return true;
    } catch {
      return false;
    }
  },

  exportData: () => {
    const { members, rootId, metadata } = get();
    return membersToJSON(members, rootId, metadata);
  },

  // O(1) lookup via map
  getMemberById: (id) => get().membersMap.get(id),

  // O(1) lookup via children index
  getChildren: (id) => {
    const { childrenIndex, membersMap } = get();
    const childIds = childrenIndex.get(id) ?? [];
    return childIds
      .map((cid) => membersMap.get(cid))
      .filter(Boolean) as FamilyMember[];
  },

  getFilteredMembers: () => {
    const { members, searchQuery } = get();
    if (!searchQuery) return members;
    const lowerQuery = searchQuery.toLowerCase();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(lowerQuery) ||
        (m.branch && m.branch.toLowerCase().includes(lowerQuery)) ||
        (m.occupation && m.occupation.toLowerCase().includes(lowerQuery)) ||
        (m.notes && m.notes.toLowerCase().includes(lowerQuery)),
    );
  },
}));
