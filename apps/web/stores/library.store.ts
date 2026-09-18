import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export interface LibraryEntry {
  id: string;
  userId: string;
  gameId: string;
  status: string;
  hoursPlayed: number | null;
  hoursTotal: number | null;
  durationSource: string | null;
  playingDevice: string | null;
  steamDeck: string | null;
  isFree: boolean;
  priority: number;
  addedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  notes: string | null;
  game: {
    id: string;
    title: string;
    slug: string;
    coverUrl: string | null;
    releaseYear: number | null;
    aggregatedRating: number | null;
    durationMainHours: number | null;
    genres: { genre: { code: string; name: string } }[];
    platforms: { platform: { code: string; name: string } }[];
  };
  stores: { storeCode: string }[];
}

const STATUSES = ['ALL', 'BACKLOG', 'IN_PROGRESS', 'COMPLETED', 'ABANDONED', 'OCCASIONAL'] as const;

type EntryInput = Partial<LibraryEntry> & {
  aggregatedRating?: number | null;
  storeCodes?: string[];
};

export const useLibraryStore = defineStore('library', () => {
  const entries = ref<LibraryEntry[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const activeTab = ref<string>('ALL');
  const searchQuery = ref('');

  const { fetchApi } = useApi();

  const filteredEntries = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();
    return entries.value.filter((e) => {
      const matchesStatus = activeTab.value === 'ALL' ? e.status !== 'WISHLIST' : e.status === activeTab.value;
      const matchesSearch = !q || e.game.title.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  });

  async function fetchLibrary(status?: string) {
    isLoading.value = true;
    error.value = null;
    try {
      const url = status && status !== 'ALL' ? `/library?status=${status}` : '/library';
      const data = await fetchApi<LibraryEntry[]>(url);
      entries.value = data;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
    } finally {
      isLoading.value = false;
    }
  }

  async function addEntry(gameId: string, status: string, initial?: EntryInput) {
    isLoading.value = true;
    try {
      const payload: Record<string, any> = { gameId, status };
      if (initial?.hoursTotal !== undefined) payload.hoursTotal = initial.hoursTotal;
      if (initial?.durationSource !== undefined) payload.durationSource = initial.durationSource;
      if (initial?.steamDeck !== undefined) payload.steamDeck = initial.steamDeck;
      if (initial?.notes !== undefined) payload.notes = initial.notes;
      if (initial?.aggregatedRating !== undefined) payload.aggregatedRating = initial.aggregatedRating;
      if (initial?.isFree !== undefined) payload.isFree = initial.isFree;
      if (initial?.stores?.length) payload.storeCodes = initial.stores.map((s) => s.storeCode);

      const data = await fetchApi<LibraryEntry>('/library', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      entries.value.push(data);
      return data;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function updateEntry(entryId: string, updates: EntryInput) {
    isLoading.value = true;
    try {
      const data = await fetchApi<LibraryEntry>(`/library/${entryId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      const idx = entries.value.findIndex((e) => e.id === entryId);
      if (idx !== -1) entries.value[idx] = data;
      return data;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function removeEntry(entryId: string) {
    isLoading.value = true;
    try {
      await fetchApi(`/library/${entryId}`, { method: 'DELETE' });
      entries.value = entries.value.filter((e) => e.id !== entryId);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  return {
    entries,
    isLoading,
    error,
    activeTab,
    searchQuery,
    STATUSES,
    filteredEntries,
    fetchLibrary,
    addEntry,
    updateEntry,
    removeEntry,
  };
});
