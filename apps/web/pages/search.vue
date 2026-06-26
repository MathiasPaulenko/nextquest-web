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
        <div class="relative h-52 overflow-hidden">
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
          <h3 class="font-bold text-slate-100 truncate mb-1">{{ game.title }}</h3>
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
            @click="importGame(game.externalId)"
            :disabled="importing === game.externalId"
            class="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-600/30 rounded-xl text-sm font-semibold text-emerald-300 transition disabled:opacity-50"
          >
            <IconPlus size="sm" />
            {{ importing === game.externalId ? 'Importando...' : 'Anadir a biblioteca' }}
          </button>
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

async function importGame(externalId: string) {
  importing.value = externalId;
  try {
    await fetchApi(`/catalog/import/${externalId}`, { method: 'POST' });
    alert('Juego importado correctamente');
  } catch (err) {
    alert(err instanceof Error ? err.message : 'Error al importar');
  } finally {
    importing.value = null;
  }
}
</script>
