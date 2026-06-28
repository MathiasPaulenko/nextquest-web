<template>
  <div>
    <h1 class="text-3xl font-extrabold tracking-tight text-slate-100 mb-8">Buscar juegos</h1>

    <!-- Search bar -->
    <div class="max-w-2xl mb-10">
      <div class="relative">
        <input
          v-model="query"
          type="text"
          placeholder="Escribe el nombre de un juego..."
          class="w-full pl-12 pr-4 py-3.5 bg-slate-900/80 backdrop-blur border border-slate-700/60 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/10 transition shadow-lg"
          @keyup.enter="handleSearch"
        />
        <IconSearch class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
        <button
          @click="handleSearch"
          :disabled="isLoading"
          class="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-700 rounded-xl text-sm font-semibold text-white transition shadow-md"
        >
          {{ isLoading ? '...' : 'Buscar' }}
        </button>
      </div>
    </div>

    <p v-if="error" class="p-4 rounded-xl bg-red-950/30 border border-red-900/40 text-red-300 mb-6">{{ error }}</p>

    <!-- Results -->
    <div v-if="results.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      <div
        v-for="game in results"
        :key="game.id"
        class="group bg-slate-900/80 backdrop-blur border border-slate-800/80 rounded-2xl overflow-hidden hover:border-slate-600/80 transition-all duration-300 hover:shadow-xl hover:shadow-black/20"
      >
        <div class="relative h-52 overflow-hidden cursor-pointer" @click="openGame(game)">
          <img
            v-if="game.coverUrl"
            :src="game.coverUrl"
            :alt="game.title"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div v-else class="w-full h-full bg-slate-800 flex items-center justify-center">
            <div class="text-center">
              <IconPlay size="lg" class="text-slate-600 mx-auto mb-2" />
              <span class="text-xs text-slate-500">Sin portada</span>
            </div>
          </div>
        </div>
        <div class="p-4">
          <h3 class="font-bold text-slate-100 truncate mb-1 hover:text-violet-400 transition cursor-pointer" @click="openGame(game)">{{ game.title }}</h3>
          <div class="flex items-center gap-3 text-xs text-slate-500 mb-3">
            <span v-if="game.releaseYear">{{ game.releaseYear }}</span>
            <span v-if="game.aggregatedRating" class="flex items-center gap-1 text-amber-400">
              <IconStar size="sm" />
              {{ game.aggregatedRating.toFixed(0) }}
            </span>
            <span v-if="game.durationMainHours">{{ Math.round(game.durationMainHours) }}h</span>
          </div>
          <div class="flex flex-wrap gap-1.5 mb-4">
            <span
              v-for="genre in game.genres.slice(0, 3)"
              :key="genre.code"
              class="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/50 text-slate-400"
            >
              {{ genre.name }}
            </span>
            <span v-if="game.genres.length > 3" class="text-[10px] text-slate-600">+{{ game.genres.length - 3 }}</span>
          </div>
          <button
            v-if="!game.dbId"
            @click="importGame(game)"
            :disabled="importing === game.externalId"
            class="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-600/30 rounded-xl text-sm font-semibold text-emerald-300 transition disabled:opacity-50"
          >
            <IconPlus size="sm" />
            {{ importing === game.externalId ? 'Importando...' : 'Añadir a biblioteca' }}
          </button>
          <div v-else class="flex items-center gap-2">
            <NuxtLink :to="`/game/${game.dbId}`" class="flex-1 flex items-center justify-center gap-2 py-2.5 bg-violet-600/20 hover:bg-violet-600/30 border border-violet-600/30 rounded-xl text-sm font-semibold text-violet-300 transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
              Ver detalle
            </NuxtLink>
            <span class="px-3 py-2.5 bg-slate-800/60 border border-slate-700/40 rounded-xl text-xs text-slate-400 font-medium">En biblioteca</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="hasSearched && !isLoading" class="text-center py-16">
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 mb-4">
        <IconSearch size="lg" class="text-slate-500" />
      </div>
      <p class="text-slate-400">No se encontraron resultados</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

interface CatalogGame {
  id: string;
  externalId: string;
  dbId?: string | null;
  title: string;
  slug: string;
  releaseYear: number | null;
  coverUrl: string | null;
  summary: string | null;
  durationMainHours: number | null;
  durationExtraHours: number | null;
  duration100Hours: number | null;
  aggregatedRating: number | null;
  genres: { code: string; name: string }[];
  platforms: { code: string; name: string }[];
}

const { fetchApi } = useApi();
const libraryStore = useLibraryStore();

const query = ref('');
const results = ref<CatalogGame[]>([]);
const isLoading = ref(false);
const hasSearched = ref(false);
const error = ref<string | null>(null);
const importing = ref<string | null>(null);

async function handleSearch() {
  if (!query.value.trim()) return;
  isLoading.value = true;
  hasSearched.value = true;
  error.value = null;
  try {
    const data = await fetchApi<CatalogGame[]>(`/catalog/search?q=${encodeURIComponent(query.value.trim())}`);
    results.value = data;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error de busqueda';
  } finally {
    isLoading.value = false;
  }
}

async function importGame(game: CatalogGame) {
  importing.value = game.externalId;
  try {
    const imported = await fetchApi<CatalogGame>(`/catalog/import/${game.externalId}`, { method: 'POST' });
    const dbId = imported?.id || imported?.dbId;
    if (dbId) {
      await libraryStore.addEntry(dbId, 'BACKLOG');
      game.dbId = dbId;
    }
  } catch (err) {
    alert(err instanceof Error ? err.message : 'Error al importar');
  } finally {
    importing.value = null;
  }
}

async function openGame(game: CatalogGame) {
  if (game.dbId) {
    navigateTo(`/game/${game.dbId}`);
  } else {
    navigateTo(`/preview/${game.externalId}`);
  }
}
</script>
