<template>
  <div>
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-100">Biblioteca (Tabla)</h1>
        <p class="text-slate-500 mt-1">{{ allEntries.length }} juegos</p>
      </div>
      <div class="flex items-center gap-3">
        <NuxtLink to="/library" class="text-sm text-slate-400 hover:text-violet-300 transition">Vista tarjetas</NuxtLink>
      </div>
    </div>

    <!-- Search + filters -->
    <div class="flex flex-wrap items-center gap-3 mb-4">
      <div class="relative flex-1 min-w-[200px] max-w-md">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar..."
          class="w-full pl-9 pr-4 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:border-violet-500/50 focus:outline-none transition"
        />
      </div>
      <select v-model="statusFilter" class="px-3 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none transition">
        <option value="">Todos</option>
        <option v-for="s in STATUSES" :key="s" :value="s">{{ statusLabel(s) }}</option>
      </select>
      <select v-model="sortBy" class="px-3 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none transition">
        <option value="title">Titulo</option>
        <option value="rating">Nota</option>
        <option value="duration">Duracion</option>
        <option value="year">Año</option>
      </select>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center gap-3 text-slate-400 py-12">
      <IconSpinner /> Cargando...
    </div>

    <!-- Table -->
    <div v-else-if="filteredEntries.length" class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-slate-800 bg-slate-900/80">
            <th class="text-left px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap">Juego</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-16">Nota</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-20">Duracion</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-16">Ratio</th>
            <th class="text-left px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-24">Tienda</th>
            <th class="text-left px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-28">Estado</th>
            <th class="text-left px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap min-w-[160px]">Comentario</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-20">SteamDeck</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="entry in filteredEntries"
            :key="entry.id"
            class="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors"
          >
            <!-- Title -->
            <td class="px-3 py-2">
              <NuxtLink :to="`/game/${entry.gameId}`" class="text-slate-200 hover:text-violet-300 transition font-medium">
                {{ entry.game.title }}
              </NuxtLink>
              <div v-if="entry.game.releaseYear" class="text-[10px] text-slate-500">{{ entry.game.releaseYear }}</div>
            </td>

            <!-- Rating (editable) -->
            <td class="px-3 py-2 text-center">
              <input
                v-model.number="entry.userRating"
                type="number"
                min="0" max="10" step="0.1"
                class="w-14 px-1.5 py-1 bg-slate-950 border border-slate-800 rounded text-center text-amber-400 font-semibold focus:border-violet-500/50 focus:outline-none transition"
                @change="saveField(entry.id, { userRating: entry.userRating })"
              />
            </td>

            <!-- Duration -->
            <td class="px-3 py-2 text-center text-slate-300">
              {{ entry.game.durationMainHours ? entry.game.durationMainHours.toFixed(0) + 'h' : '-' }}
            </td>

            <!-- Ratio -->
            <td class="px-3 py-2 text-center text-slate-400 text-xs">
              {{ entry.game.aggregatedRating && entry.game.durationMainHours ? (entry.game.aggregatedRating / 10 / entry.game.durationMainHours).toFixed(2) : '-' }}
            </td>

            <!-- Tienda (stores) -->
            <td class="px-3 py-2">
              <span class="text-xs text-slate-400">{{ entry.stores.map(s => storeLabel(s.storeCode)).join(', ') || '-' }}</span>
            </td>

            <!-- Status (editable select) -->
            <td class="px-3 py-2">
              <div class="relative">
                <select
                  v-model="entry.status"
                  class="w-full px-2 pr-6 py-1 bg-slate-950 border border-slate-800 rounded text-xs focus:border-violet-500/50 focus:outline-none transition appearance-none cursor-pointer"
                  :class="statusTextColor(entry.status)"
                  @change="saveField(entry.id, { status: entry.status })"
                >
                  <option v-for="s in STATUSES" :key="s" :value="s">{{ statusLabel(s) }}</option>
                </select>
                <svg class="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
              </div>
            </td>

            <!-- Notes (editable) -->
            <td class="px-3 py-2">
              <input
                v-model="entry.notes"
                type="text"
                placeholder="-"
                class="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded text-xs text-slate-300 focus:border-violet-500/50 focus:outline-none transition"
                @change="saveField(entry.id, { notes: entry.notes })"
              />
            </td>

            <!-- SteamDeck (editable select) -->
            <td class="px-3 py-2 text-center">
              <div class="relative inline-block">
                <select
                  v-model="entry.steamDeck"
                  class="px-1.5 pr-5 py-1 bg-slate-950 border border-slate-800 rounded text-xs focus:border-violet-500/50 focus:outline-none transition appearance-none cursor-pointer"
                  :class="entry.steamDeck === 'Si' ? 'text-emerald-400' : entry.steamDeck === 'No' ? 'text-rose-400' : 'text-slate-500'"
                  @change="saveField(entry.id, { steamDeck: entry.steamDeck || null })"
                >
                  <option value="">-</option>
                  <option value="Si">Si</option>
                  <option value="No">No</option>
                </select>
                <svg class="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
              </div>
            </td>

          </tr>
        </tbody>
      </table>
    </div>

    <!-- Empty -->
    <div v-else class="text-center py-16">
      <p class="text-slate-400">No hay juegos que mostrar</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { LibraryStatusConfig } from '@nextquest/shared-types';

interface LibraryEntry {
  id: string;
  gameId: string;
  status: string;
  userRating: number | null;
  hoursPlayed: number | null;
  hoursTotal: number | null;
  playingDevice: string | null;
  steamDeck: string | null;
  priority: number;
  notes: string | null;
  stores: { storeCode: string }[];
  game: {
    id: string;
    title: string;
    releaseYear: number | null;
    aggregatedRating: number | null;
    durationMainHours: number | null;
  };
}

const { fetchApi } = useApi();

const STATUSES = ['BACKLOG', 'IN_PROGRESS', 'COMPLETED', 'ABANDONED', 'WISHLIST'] as const;
const allEntries = ref<LibraryEntry[]>([]);
const loading = ref(true);
const searchQuery = ref('');
const statusFilter = ref('');
const sortBy = ref('title');

const filteredEntries = computed(() => {
  let result = [...allEntries.value];

  const q = searchQuery.value.trim().toLowerCase();
  if (q) result = result.filter(e => e.game.title.toLowerCase().includes(q));

  if (statusFilter.value) result = result.filter(e => e.status === statusFilter.value);

  result.sort((a, b) => {
    switch (sortBy.value) {
      case 'rating': return (b.userRating || 0) - (a.userRating || 0);
      case 'duration': return (b.game.durationMainHours || 0) - (a.game.durationMainHours || 0);
      case 'year': return (b.game.releaseYear || 0) - (a.game.releaseYear || 0);
      default: return a.game.title.localeCompare(b.game.title);
    }
  });

  return result;
});

function statusLabel(status: string) {
  return LibraryStatusConfig[status]?.label ?? status;
}

function statusTextColor(status: string) {
  const map: Record<string, string> = {
    BACKLOG: 'text-slate-300',
    IN_PROGRESS: 'text-emerald-400',
    COMPLETED: 'text-sky-400',
    ABANDONED: 'text-rose-400',
    WISHLIST: 'text-amber-400',
  };
  return map[status] || 'text-slate-300';
}

function storeLabel(code: string) {
  switch (code.toUpperCase()) {
    case 'STEAM': return 'Steam';
    case 'GOG': return 'GOG';
    case 'EPIC': return 'Epic';
    case 'EPICGAME': return 'Epic';
    case 'GAMEPASS': return 'GamePass';
    case 'PSN': return 'PSN';
    case 'XBOX': return 'Xbox';
    case 'SWITCH_ESHOP': return 'Switch';
    default: return code;
  }
}

async function fetchAll() {
  loading.value = true;
  try {
    const data = await fetchApi<LibraryEntry[]>('/library');
    allEntries.value = data;
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

async function saveField(entryId: string, updates: Record<string, any>) {
  try {
    await fetchApi(`/library/${entryId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  } catch (e) {
    console.error('Error saving:', e);
  }
}

onMounted(fetchAll);
</script>
