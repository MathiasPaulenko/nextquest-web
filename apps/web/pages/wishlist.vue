<template>
  <div>
    <!-- Header -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-100">Wishlist</h1>
        <p class="text-slate-500 mt-1">{{ wishlistEntries.length }} juegos en wishlist</p>
      </div>
      <NuxtLink to="/search" class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold shadow-lg shadow-violet-900/30 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
        Anadir juego
      </NuxtLink>
    </div>

    <!-- Search -->
    <div class="mb-6">
      <div class="relative max-w-md">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por nombre..."
          class="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/10 transition"
        />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="flex items-center gap-3 text-slate-400 py-12">
      <IconSpinner />
      Cargando...
    </div>
    <div v-else-if="error" class="p-4 rounded-xl bg-red-950/30 border border-red-900/40 text-red-300">{{ error }}</div>

    <!-- Empty state -->
    <div v-else-if="filteredEntries.length === 0" class="text-center py-16">
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 mb-4">
        <svg class="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
      </div>
      <p class="text-slate-400">No hay juegos en tu wishlist</p>
    </div>

    <!-- Grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      <div
        v-for="entry in filteredEntries"
        :key="entry.id"
        class="group relative bg-slate-900/80 backdrop-blur border border-slate-800/80 rounded-2xl overflow-hidden hover:border-slate-600/80 transition-all duration-300 hover:shadow-xl hover:shadow-black/20"
      >
        <!-- Cover -->
        <div class="relative h-48 overflow-hidden">
          <img
            v-if="entry.game.coverUrl"
            :src="entry.game.coverUrl"
            :alt="entry.game.title"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div v-else class="w-full h-full bg-slate-800 flex items-center justify-center">
            <div class="text-center">
              <IconPlay size="lg" class="text-slate-600 mx-auto mb-2" />
              <span class="text-xs text-slate-500">Sin portada</span>
            </div>
          </div>
          <!-- Status badge -->
          <div class="absolute top-3 left-3">
            <span class="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-md shadow-lg bg-pink-900/60 text-pink-200 border border-pink-500/30">
              Wishlist
            </span>
          </div>
        </div>

        <!-- Info -->
        <div class="p-4">
          <NuxtLink
            :to="`/game/${entry.gameId}`"
            class="font-bold text-slate-100 truncate mb-1 hover:text-violet-400 transition block"
          >
            {{ entry.game.title }}
          </NuxtLink>
          <div class="flex items-center gap-2 mb-2 text-[10px]">
            <span v-if="entry.game.releaseYear" class="text-slate-500">{{ entry.game.releaseYear }}</span>
            <span
              class="px-1.5 py-0.5 rounded-md font-bold border"
              :class="entry.isFree ? 'text-emerald-300 bg-emerald-950/80 border-emerald-800/60' : 'text-amber-300 bg-amber-950/80 border-amber-800/60'"
            >
              {{ entry.isFree ? 'Gratis' : 'Pagado' }}
            </span>
            <span
              v-for="s in entry.stores.slice(0, 3)"
              :key="s.storeCode"
              class="px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700/50"
            >
              {{ storeLabel(s.storeCode) }}
            </span>
          </div>

          <!-- Genres -->
          <div class="flex flex-wrap gap-1.5 mb-3">
            <span
              v-for="g in entry.game.genres.slice(0, 3)"
              :key="g.genre.code"
              class="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/50 text-slate-400"
            >
              {{ g.genre.name }}
            </span>
          </div>

          <!-- Actions -->
          <div class="flex gap-2">
            <div class="relative flex-1">
              <select
                v-model="entry.status"
                @change="moveFromWishlist(entry.id, entry.status)"
                class="w-full px-2.5 pr-8 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:border-violet-500/50 focus:outline-none transition appearance-none"
              >
                <option value="WISHLIST" selected>Wishlist</option>
                <option value="BACKLOG">Pendientes</option>
                <option value="IN_PROGRESS">En Progreso</option>
                <option value="COMPLETED">Completados</option>
                <option value="ABANDONED">Abandonados</option>
              </select>
              <svg class="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
            </div>
            <button
              @click="removeEntry(entry.id)"
              class="px-3 py-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-950/30 transition"
              title="Eliminar"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useLibraryStore, type LibraryEntry } from '../stores/library.store';

const library = useLibraryStore();
const searchQuery = ref('');
const isLoading = ref(false);
const error = ref<string | null>(null);
const allEntries = ref<LibraryEntry[]>([]);

const { fetchApi } = useApi();

const wishlistEntries = computed(() => allEntries.value.filter(e => e.status === 'WISHLIST'));

const filteredEntries = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return wishlistEntries.value;
  return wishlistEntries.value.filter(e => e.game.title.toLowerCase().includes(q));
});

function storeLabel(code: string) {
  switch (code.toUpperCase()) {
    case 'STEAM': return 'Steam';
    case 'GOG': return 'GOG';
    case 'EPIC': return 'Epic';
    case 'GAMEPASS': return 'GamePass';
    case 'PSN': return 'PSN';
    case 'XBOX': return 'Xbox';
    case 'SWITCH_ESHOP': return 'Switch';
    default: return code;
  }
}

async function fetchWishlist() {
  isLoading.value = true;
  error.value = null;
  try {
    allEntries.value = await fetchApi<LibraryEntry[]>('/library?status=WISHLIST');
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error';
  } finally {
    isLoading.value = false;
  }
}

async function moveFromWishlist(entryId: string, newStatus: string) {
  if (newStatus === 'WISHLIST') return;
  try {
    await fetchApi(`/library/${entryId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    });
    allEntries.value = allEntries.value.filter(e => e.id !== entryId);
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error';
  }
}

async function removeEntry(entryId: string) {
  try {
    await fetchApi(`/library/${entryId}`, { method: 'DELETE' });
    allEntries.value = allEntries.value.filter(e => e.id !== entryId);
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error';
  }
}

onMounted(() => {
  fetchWishlist();
});
</script>
