<template>
  <div>
    <!-- Header -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-100">Mi Biblioteca</h1>
        <p class="text-slate-500 mt-1">{{ library.entries.length }} juegos en total</p>
      </div>
      <div class="flex items-center gap-3">
        <NuxtLink to="/library-table" class="flex items-center gap-1.5 text-sm text-slate-400 hover:text-violet-300 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
          Vista tabla
        </NuxtLink>
        <NuxtLink to="/stats" class="flex items-center gap-1.5 text-sm text-slate-400 hover:text-violet-300 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
          Estadísticas
        </NuxtLink>
        <NuxtLink to="/search" class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold shadow-lg shadow-violet-900/30 transition">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Anadir juego
        </NuxtLink>
      </div>
    </div>

    <!-- Search -->
    <div class="mb-6">
      <div class="relative max-w-md">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input
          v-model="library.searchQuery"
          type="text"
          placeholder="Buscar por nombre..."
          class="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/10 transition"
        />
      </div>
    </div>

    <!-- Status tabs -->
    <div class="flex flex-wrap gap-2 mb-8">
      <button
        v-for="status in library.STATUSES"
        :key="status"
        @click="library.activeTab = status"
        :class="[
          'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border',
          library.activeTab === status
            ? 'bg-slate-800 text-white border-slate-600 shadow-lg'
            : 'bg-slate-900/60 text-slate-400 border-slate-800/60 hover:border-slate-600 hover:text-slate-200',
        ]"
      >
        <span class="w-2 h-2 rounded-full" :class="status === 'ALL' ? 'bg-violet-400' : statusColor(status)" />
        {{ status === 'ALL' ? 'Todos' : statusLabel(status) }}
        <span v-if="status === 'ALL'" class="text-xs font-bold px-2 py-0.5 rounded-lg"
              :class="library.activeTab === status ? 'bg-slate-700 text-slate-200' : 'bg-slate-800 text-slate-500'">
          {{ countAll }}
        </span>
        <span v-else-if="countByStatus[status]" class="text-xs font-bold px-2 py-0.5 rounded-lg"
              :class="library.activeTab === status ? 'bg-slate-700 text-slate-200' : 'bg-slate-800 text-slate-500'">
          {{ countByStatus[status] }}
        </span>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="library.isLoading" class="flex items-center gap-3 text-slate-400 py-12">
      <IconSpinner />
      Cargando...
    </div>
    <div v-else-if="library.error" class="p-4 rounded-xl bg-red-950/30 border border-red-900/40 text-red-300">{{ library.error }}</div>

    <!-- Empty state -->
    <div v-else-if="library.filteredEntries.length === 0" class="text-center py-16">
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 mb-4">
        <svg class="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
      </div>
      <p class="text-slate-400">No hay juegos en esta seccion</p>
    </div>

    <!-- Grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      <div
        v-for="entry in library.filteredEntries"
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
            <span class="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-md shadow-lg"
                  :class="statusBadgeClass(entry.status)">
              {{ statusLabel(entry.status) }}
            </span>
          </div>
          <!-- Priority -->
          <div v-if="entry.priority" class="absolute top-3 right-3">
            <span class="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold backdrop-blur-md bg-black/60 text-white shadow-lg">
              <IconStar size="sm" />
              P{{ entry.priority }}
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
              v-if="entry.steamDeck && entry.steamDeck.toUpperCase() !== 'UNSUPPORTED'"
              class="px-1.5 py-0.5 rounded-md font-bold border text-emerald-300 bg-emerald-950/80 border-emerald-800/60"
            >
              Steam Deck
            </span>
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
            <span v-if="entry.stores.length > 3" class="text-slate-600">+{{ entry.stores.length - 3 }}</span>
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
            <span v-if="entry.game.genres.length > 3" class="text-[10px] text-slate-600">+{{ entry.game.genres.length - 3 }}</span>
          </div>

          <!-- Stats -->
          <div class="flex items-center gap-3 text-xs text-slate-500 mb-4">
            <span v-if="entry.game.aggregatedRating" class="flex items-center gap-1 text-amber-400">
              <IconStar size="sm" />
              {{ (entry.game.aggregatedRating / 10).toFixed(1) }}/10
            </span>
            <span v-if="entry.hoursTotal" class="flex items-center gap-1">
              <IconClock size="sm" />
              {{ Math.round(entry.hoursTotal) }}h
            </span>
          </div>

          <!-- Actions -->
          <div class="flex gap-2">
            <div class="relative flex-1">
              <select
                v-model="entry.status"
                @change="library.updateEntry(entry.id, { status: entry.status })"
                class="w-full px-2.5 pr-8 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:border-violet-500/50 focus:outline-none transition appearance-none"
              >
                <option v-for="s in ['BACKLOG', 'IN_PROGRESS', 'COMPLETED', 'ABANDONED', 'WISHLIST', 'OCCASIONAL']" :key="s" :value="s">{{ statusLabel(s) }}</option>
              </select>
              <svg class="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
            </div>
            <button
              @click="library.removeEntry(entry.id)"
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
import { computed, onMounted, watch } from 'vue';
import { useLibraryStore } from '../stores/library.store';
import { LibraryStatusConfig } from '@nextquest/shared-types';
import { useStoreLabel } from '../composables/useStoreLabel';

const library = useLibraryStore();
const { storeLabel } = useStoreLabel();

function statusLabel(status: string) {
  return LibraryStatusConfig[status]?.label ?? status;
}

function statusColor(status: string) {
  return LibraryStatusConfig[status]?.color ?? 'bg-slate-500';
}

function statusBadgeClass(status: string) {
  return LibraryStatusConfig[status]?.badge ?? 'bg-slate-800/80 text-slate-300';
}

const countAll = computed(() => {
  return library.entries.filter(e => e.status !== 'WISHLIST').length;
});

const countByStatus = computed(() => {
  const counts: Record<string, number> = {};
  for (const entry of library.entries) {
    counts[entry.status] = (counts[entry.status] || 0) + 1;
  }
  return counts;
});

onMounted(() => {
  library.fetchLibrary();
});

watch(() => library.activeTab, () => {
  library.fetchLibrary();
});
</script>
