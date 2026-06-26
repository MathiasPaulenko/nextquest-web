import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export interface LibraryEntry {
  id: string;
  userId: string;
  gameId: string;
  status: string;
  userRating: number | null;
  hoursPlayed: number | null;
  hoursTotal: number | null;
  playingDevice: string | null;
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

const STATUSES = ['BACKLOG', 'IN_PROGRESS', 'COMPLETED', 'ABANDONED', 'WISHLIST'] as const;

export const useLibraryStore = defineStore('library', () => {
  const entries = ref<LibraryEntry[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const activeTab = ref<string>('BACKLOG');
  const searchQuery = ref('');

  const { fetchApi } = useApi();

  const filteredEntries = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();
    return entries.value.filter((e) => {
      const matchesStatus = e.status === activeTab.value;
      const matchesSearch = !q || e.game.title.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  });

  async function fetchLibrary(status?: string) {
    isLoading.value = true;
    error.value = null;
    try {
      const url = status ? `/library?status=${status}` : '/library';
      const data = await fetchApi<LibraryEntry[]>(url);
      entries.value = data;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
    } finally {
      isLoading.value = false;
    }
  }

  async function addEntry(gameId: string, status: string) {
    isLoading.value = true;
    try {
      const data = await fetchApi<LibraryEntry>('/library', {
        method: 'POST',
        body: JSON.stringify({ gameId, status }),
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

  async function updateEntry(entryId: string, updates: Partial<LibraryEntry>) {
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
