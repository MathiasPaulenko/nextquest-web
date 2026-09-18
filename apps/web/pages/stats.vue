<template>
  <div class="min-h-screen bg-slate-950 text-slate-200 p-6">
    <div class="max-w-6xl mx-auto space-y-6">
      <header class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-white">Estadísticas</h1>
        <NuxtLink
          to="/library"
          class="px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm hover:border-slate-600 transition"
        >
          Volver a la biblioteca
        </NuxtLink>
      </header>

      <!-- Filters -->
      <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-wrap items-end gap-4">
        <div class="flex flex-col gap-1">
          <label class="text-[10px] uppercase tracking-wider text-slate-500">Nota mínima</label>
          <input
            v-model.number="minRating"
            type="number"
            min="0"
            max="10"
            step="0.5"
            class="w-20 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-sm text-slate-200 focus:border-violet-500/50 focus:outline-none"
          />
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-[10px] uppercase tracking-wider text-slate-500">Nota máxima</label>
          <input
            v-model.number="maxRating"
            type="number"
            min="0"
            max="10"
            step="0.5"
            class="w-20 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-sm text-slate-200 focus:border-violet-500/50 focus:outline-none"
          />
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-[10px] uppercase tracking-wider text-slate-500">Completado desde</label>
          <input
            v-model="completedFrom"
            type="date"
            class="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-sm text-slate-200 focus:border-violet-500/50 focus:outline-none"
          />
        </div>
        <div class="flex flex-col gap-1">
          <label class="text-[10px] uppercase tracking-wider text-slate-500">Completado hasta</label>
          <input
            v-model="completedTo"
            type="date"
            class="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-sm text-slate-200 focus:border-violet-500/50 focus:outline-none"
          />
        </div>
        <button
          @click="resetFilters"
          class="px-3 py-1.5 text-xs text-slate-400 hover:text-white border border-slate-800 rounded hover:border-slate-600 transition"
        >
          Reset
        </button>
      </div>

      <div v-if="loading" class="text-center py-20 text-slate-500">
        Cargando...
      </div>

      <template v-else>
        <!-- Totales -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div class="text-3xl font-bold text-violet-400">{{ totalGames }}</div>
            <div class="text-xs text-slate-500 uppercase tracking-wider mt-1">Juegos totales</div>
          </div>
          <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div class="text-3xl font-bold text-emerald-400">{{ completedGames }}</div>
            <div class="text-xs text-slate-500 uppercase tracking-wider mt-1">Completados</div>
          </div>
          <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div class="text-3xl font-bold text-sky-400">{{ hoursTotal.toFixed(0) }}</div>
            <div class="text-xs text-slate-500 uppercase tracking-wider mt-1">Horas totales</div>
          </div>
          <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <div class="text-3xl font-bold text-amber-400">{{ avgRating.toFixed(1) }}</div>
            <div class="text-xs text-slate-500 uppercase tracking-wider mt-1">Nota media</div>
          </div>
        </div>

        <!-- Por estado -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Por estado</h2>
            <div class="space-y-3">
              <div v-for="[status, count] in statusCounts" :key="status" class="flex items-center gap-3">
                <span class="w-24 text-xs text-slate-400">{{ statusLabel(status) }}</span>
                <div class="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full"
                    :class="statusColor(status)"
                    :style="{ width: totalGames ? `${(count / totalGames) * 100}%` : '0%' }"
                    :title="`${count} juegos (${percent(count)}%)`"
                  />
                </div>
                <span class="w-16 text-right text-xs text-slate-300">{{ count }} ({{ percent(count) }}%)</span>
              </div>
            </div>
          </div>

          <!-- Por tienda -->
          <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Por tienda</h2>
            <div class="space-y-3">
              <div v-for="[code, count] in storeCounts" :key="code" class="flex items-center gap-3">
                <span class="w-24 text-xs text-slate-400">{{ storeLabel(code) }}</span>
                <div class="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full bg-violet-500"
                    :style="{ width: totalGames ? `${(count / totalGames) * 100}%` : '0%' }"
                    :title="`${count} juegos (${percent(count)}%)`"
                  />
                </div>
                <span class="w-16 text-right text-xs text-slate-300">{{ count }} ({{ percent(count) }}%)</span>
              </div>
            </div>
          </div>

          <!-- Por género -->
          <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Por género</h2>
            <div class="space-y-3">
              <div v-for="[genre, count] in genreCounts" :key="genre" class="flex items-center gap-3">
                <span class="w-28 text-xs text-slate-400 truncate" :title="genre">{{ genre }}</span>
                <div class="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full bg-rose-500"
                    :style="{ width: totalGames ? `${(count / totalGames) * 100}%` : '0%' }"
                    :title="`${count} juegos (${percent(count)}%)`"
                  />
                </div>
                <span class="w-16 text-right text-xs text-slate-300">{{ count }} ({{ percent(count) }}%)</span>
              </div>
            </div>
          </div>

          <!-- SteamDeck -->
          <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Steam Deck</h2>
            <div class="space-y-3">
              <div v-for="[label, count] in steamDeckCounts" :key="label" class="flex items-center gap-3">
                <span class="w-24 text-xs text-slate-400">{{ label }}</span>
                <div class="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full bg-emerald-500"
                    :style="{ width: totalGames ? `${(count / totalGames) * 100}%` : '0%' }"
                    :title="`${count} juegos (${percent(count)}%)`"
                  />
                </div>
                <span class="w-16 text-right text-xs text-slate-300">{{ count }} ({{ percent(count) }}%)</span>
              </div>
            </div>
          </div>

          <!-- Precio -->
          <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Precio</h2>
            <div class="space-y-3">
              <div v-for="[label, count] in priceCounts" :key="label" class="flex items-center gap-3">
                <span class="w-24 text-xs text-slate-400">{{ label }}</span>
                <div class="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full"
                    :class="label === 'Gratis' ? 'bg-emerald-500' : 'bg-amber-500'"
                    :style="{ width: totalGames ? `${(count / totalGames) * 100}%` : '0%' }"
                    :title="`${count} juegos (${percent(count)}%)`"
                  />
                </div>
                <span class="w-16 text-right text-xs text-slate-300">{{ count }} ({{ percent(count) }}%)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Top rated -->
        <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
          <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Mejores valorados</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div
              v-for="entry in topRated"
              :key="entry.id"
              class="flex items-center gap-3 p-3 rounded-lg bg-slate-950/50 border border-slate-800"
            >
              <div class="w-12 h-16 rounded bg-slate-800 flex-shrink-0 overflow-hidden">
                <img
                  v-if="entry.game.coverUrl"
                  :src="entry.game.coverUrl"
                  class="w-full h-full object-cover"
                  alt=""
                />
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm font-medium text-slate-200 truncate">{{ entry.game.title }}</div>
                <div class="text-xs text-amber-400 font-semibold">{{ (entry.game.aggregatedRating! / 10).toFixed(1) }}/10</div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useLibraryStore, type LibraryEntry } from '../stores/library.store';
import { useStoreLabel } from '../composables/useStoreLabel';

const { storeLabel } = useStoreLabel();

const loading = ref(true);
const libraryStore = useLibraryStore();

const minRating = ref<number | null>(null);
const maxRating = ref<number | null>(null);
const completedFrom = ref('');
const completedTo = ref('');

function resetFilters() {
  minRating.value = null;
  maxRating.value = null;
  completedFrom.value = '';
  completedTo.value = '';
}

const entries = computed<LibraryEntry[]>(() => libraryStore.entries);

const filteredEntries = computed(() => {
  return entries.value.filter(e => {
    const rating = e.game.aggregatedRating ? e.game.aggregatedRating / 10 : null;
    if (minRating.value !== null && rating !== null && rating < minRating.value) return false;
    if (maxRating.value !== null && rating !== null && rating > maxRating.value) return false;
    if (e.status === 'COMPLETED') {
      const completed = e.completedAt ? new Date(e.completedAt).toISOString().slice(0, 10) : null;
      if (completedFrom.value && completed && completed < completedFrom.value) return false;
      if (completedTo.value && completed && completed > completedTo.value) return false;
    }
    return true;
  });
});

function percent(count: number): string {
  if (!filteredEntries.value.length) return '0';
  return ((count / filteredEntries.value.length) * 100).toFixed(1);
}

const totalGames = computed(() => filteredEntries.value.length);
const completedGames = computed(() => filteredEntries.value.filter(e => e.status === 'COMPLETED').length);
const hoursTotal = computed(() => filteredEntries.value.reduce((sum, e) => sum + (e.hoursTotal || e.game.durationMainHours || 0), 0));
const avgRating = computed(() => {
  const rated = filteredEntries.value.filter(e => e.game.aggregatedRating);
  if (!rated.length) return 0;
  return rated.reduce((sum, e) => sum + e.game.aggregatedRating!, 0) / rated.length / 10;
});

const statusCounts = computed(() => {
  const map: Record<string, number> = {};
  for (const e of filteredEntries.value) {
    map[e.status] = (map[e.status] || 0) + 1;
  }
  return Object.entries(map).sort((a, b) => b[1] - a[1]);
});

const storeCounts = computed(() => {
  const map: Record<string, number> = {};
  for (const e of filteredEntries.value) {
    for (const s of e.stores) {
      map[s.storeCode] = (map[s.storeCode] || 0) + 1;
    }
  }
  return Object.entries(map).sort((a, b) => b[1] - a[1]);
});

const genreCounts = computed(() => {
  const map: Record<string, number> = {};
  for (const e of filteredEntries.value) {
    for (const g of e.game.genres) {
      const name = g.genre.name;
      map[name] = (map[name] || 0) + 1;
    }
  }
  return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 10);
});

const priceCounts = computed(() => {
  const map: Record<string, number> = { 'Gratis': 0, 'Pagado': 0 };
  for (const e of filteredEntries.value) {
    map[e.isFree ? 'Gratis' : 'Pagado']++;
  }
  return Object.entries(map);
});

const steamDeckCounts = computed(() => {
  const map: Record<string, number> = { 'Sí': 0, 'No': 0, 'Sin marcar': 0 };
  for (const e of filteredEntries.value) {
    if (e.steamDeck === 'Si') map['Sí']++;
    else if (e.steamDeck === 'No') map['No']++;
    else map['Sin marcar']++;
  }
  return Object.entries(map).sort((a, b) => b[1] - a[1]);
});

const topRated = computed(() => {
  return [...filteredEntries.value]
    .filter(e => e.game.aggregatedRating)
    .sort((a, b) => b.game.aggregatedRating! - a.game.aggregatedRating!)
    .slice(0, 8);
});

function statusLabel(status: string) {
  const map: Record<string, string> = {
    BACKLOG: 'Pendiente',
    IN_PROGRESS: 'Jugando',
    COMPLETED: 'Completado',
    ABANDONED: 'Abandonado',
    WISHLIST: 'Wishlist',
    OCCASIONAL: 'Ocasional',
  };
  return map[status] || status;
}

function statusColor(status: string) {
  const map: Record<string, string> = {
    BACKLOG: 'bg-slate-500',
    IN_PROGRESS: 'bg-emerald-500',
    COMPLETED: 'bg-sky-500',
    ABANDONED: 'bg-rose-500',
    WISHLIST: 'bg-amber-500',
    OCCASIONAL: 'bg-teal-500',
  };
  return map[status] || 'bg-slate-500';
}

onMounted(() => {
  loading.value = true;
  libraryStore.fetchLibrary().finally(() => {
    loading.value = false;
  });
});
</script>
