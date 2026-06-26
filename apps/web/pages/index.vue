<template>
  <div>
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-4xl font-extrabold tracking-tight mb-2">
        <span class="bg-clip-text text-transparent bg-gradient-to-r from-violet-300 via-indigo-300 to-cyan-300">What's Next?</span>
      </h1>
      <p class="text-slate-400 text-lg">Descubre que jugar ahora, basado en tu biblioteca</p>
    </div>

    <!-- Presets -->
    <div class="flex flex-wrap gap-2 mb-4">
      <button
        v-for="p in presets"
        :key="p.code"
        @click="selectedPreset = p.code; fetchRecommendations()"
        :class="[
          'px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border',
          selectedPreset === p.code
            ? 'bg-violet-600/20 border-violet-500/50 text-violet-200 shadow-lg shadow-violet-900/20'
            : 'bg-slate-900/60 border-slate-700/50 text-slate-400 hover:border-slate-600 hover:text-slate-200',
        ]"
      >
        {{ p.label }}
      </button>
    </div>

    <!-- Explanation -->
    <div class="mb-8 p-4 rounded-xl bg-slate-900/60 border border-slate-700/50 text-sm text-slate-400">
      <div class="flex items-start gap-2">
        <svg class="w-4 h-4 text-violet-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <div>
          <span class="text-violet-300 font-semibold">{{ presetDescriptions[selectedPreset].title }}</span>
          <p class="mt-1 leading-relaxed">{{ presetDescriptions[selectedPreset].description }}</p>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="flex items-center gap-3 text-slate-400 py-12">
      <IconSpinner />
      Calculando recomendaciones...
    </div>

    <!-- Error -->
    <div v-else-if="error" class="p-4 rounded-xl bg-red-950/30 border border-red-900/40 text-red-300">
      {{ error }}
    </div>

    <!-- Empty state -->
    <div v-else-if="recommendations.length === 0" class="text-center py-16">
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 mb-4">
        <svg class="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
      </div>
      <p class="text-slate-400 mb-2">No hay juegos en tu backlog para recomendar</p>
      <NuxtLink to="/search" class="inline-flex items-center gap-1.5 text-violet-400 hover:text-violet-300 font-medium transition">
        <span>Ir a Buscar</span>
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
      </NuxtLink>
    </div>

    <!-- Recommendations -->
    <div v-else class="space-y-4">
      <div
        v-for="(rec, i) in recommendations.slice(0, 10)"
        :key="rec.gameId"
        class="group relative bg-slate-900/80 backdrop-blur border border-slate-800/80 rounded-2xl p-5 hover:border-violet-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-violet-900/10"
      >
        <!-- Rank badge -->
        <div class="absolute -top-3 -left-2 w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg shadow-lg"
             :class="i === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-900' :
                      i === 1 ? 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900' :
                      i === 2 ? 'bg-gradient-to-br from-orange-700 to-orange-900 text-white' :
                      i === 3 ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white' :
                      i === 4 ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white' :
                      'bg-slate-800 text-slate-400 border border-slate-700'">
          #{{ i + 1 }}
        </div>

        <div class="flex gap-4">
          <!-- Cover image -->
          <div class="shrink-0 relative">
            <img v-if="rec.coverUrl" :src="rec.coverUrl" :alt="rec.title" class="w-20 h-28 object-cover rounded-xl shadow-md border border-slate-700/50">
            <div
              v-else
              class="w-20 h-28 rounded-xl bg-slate-800 border border-slate-700/50 flex items-center justify-center"
            >
              <svg class="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            </div>
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-4">
              <div class="flex-1 min-w-0">
                <h3 class="text-xl font-bold text-slate-100 truncate mb-1">{{ rec.title }}</h3>
                <div class="flex items-center gap-3 mb-2">
                  <div class="flex items-center gap-1.5">
                    <IconStar class="text-amber-400" />
                    <span class="text-sm font-semibold text-amber-400">
                      <template v-if="selectedPreset === 'BACKLOG_CLEANUP'">
                        {{ rec.aggregatedRating && rec.durationMainHours ? ((rec.aggregatedRating / 10) / rec.durationMainHours).toFixed(1) + ' ratio' : 'Sin ratio' }}
                      </template>
                      <template v-else>
                        {{ rec.aggregatedRating ? rec.aggregatedRating.toFixed(1) + '/10' : 'Sin rating' }}
                      </template>
                    </span>
                  </div>
                  <span class="text-xs text-slate-500">{{ rec.explanation }}</span>
                </div>
                <!-- Duration (avg) + Stores -->
                <div class="flex items-center gap-3 text-xs text-slate-400">
                  <div v-if="rec.durationMainHours" class="flex items-center gap-1">
                    <svg class="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <span>{{ rec.durationMainHours.toFixed(1) }}h</span>
                  </div>
                  <div v-if="rec.stores.length" class="flex items-center gap-1">
                    <svg class="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
                    <span>{{ rec.stores.join(', ') }}</span>
                  </div>
                  <div v-if="rec.steamDeck" class="flex items-center gap-1" :class="rec.steamDeck === 'Si' ? 'text-emerald-400' : 'text-rose-400'">
                    <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h16v16H4z M6 6h4v4H6z M14 6h4v4h-4z M6 14h12v4H6z"/></svg>
                    <span class="font-medium">Steam Deck: {{ rec.steamDeck }}</span>
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <NuxtLink
                  :to="`/game/${rec.gameId}`"
                  class="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-violet-300 hover:text-violet-200 hover:bg-violet-950/30 transition"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  Detalle
                </NuxtLink>
                <button
                  @click="expanded[rec.gameId] = !expanded[rec.gameId]"
                  class="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-violet-300 hover:bg-violet-950/30 transition"
                >
                  <svg v-if="!expanded[rec.gameId]" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                  {{ expanded[rec.gameId] ? 'Ocultar' : 'Por que?' }}
                </button>
              </div>
            </div>

            <!-- Why this game? -->
            <div v-if="expanded[rec.gameId]" class="mt-4 pt-4 border-t border-slate-800">
              <div class="space-y-3">
                <!-- Row 1: Rating | Year | Duration | Store -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div v-if="rec.aggregatedRating" class="flex items-center gap-2 bg-amber-950/40 border border-amber-800/30 rounded-xl px-4 py-3">
                    <svg class="w-5 h-5 text-amber-400 shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    <div class="min-w-0">
                      <p class="text-xs text-amber-300/70">{{ selectedPreset === 'BACKLOG_CLEANUP' ? 'Ratio' : 'IGDB' }}</p>
                      <p class="text-lg font-black text-amber-400 leading-none">
                        <template v-if="selectedPreset === 'BACKLOG_CLEANUP' && rec.durationMainHours">
                          {{ ((rec.aggregatedRating / 10) / rec.durationMainHours).toFixed(1) }}
                        </template>
                        <template v-else>
                          {{ rec.aggregatedRating.toFixed(1) }}
                        </template>
                      </p>
                    </div>
                  </div>
                  <div v-if="rec.releaseYear" class="flex items-center gap-2 bg-slate-950/60 border border-slate-800/60 rounded-xl px-4 py-3">
                    <svg class="w-5 h-5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    <div class="min-w-0">
                      <p class="text-xs text-slate-500">Lanzamiento</p>
                      <p class="text-lg font-semibold text-slate-200 leading-none">{{ rec.releaseYear }}</p>
                    </div>
                  </div>
                  <div v-if="rec.durationMainHours" class="flex items-center gap-2 bg-slate-950/60 border border-slate-800/60 rounded-xl px-4 py-3">
                    <svg class="w-5 h-5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <div class="min-w-0">
                      <p class="text-xs text-slate-500">Duracion</p>
                      <p class="text-lg font-semibold text-slate-200 leading-none">{{ rec.durationMainHours.toFixed(1) }}h</p>
                    </div>
                  </div>
                  <div v-if="rec.stores.length" class="flex items-center gap-2 bg-slate-950/60 border border-slate-800/60 rounded-xl px-4 py-3">
                    <svg class="w-5 h-5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
                    <div class="min-w-0">
                      <p class="text-xs text-slate-500">Tienda</p>
                      <p class="text-sm font-semibold text-slate-200 leading-none truncate">{{ rec.stores.join(', ') }}</p>
                    </div>
                  </div>
                </div>

                <!-- Genres + Platforms tags -->
                <div v-if="rec.genres.length || rec.platforms.length" class="flex flex-wrap gap-2">
                  <span v-for="g in rec.genres.slice(0, 4)" :key="g" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-violet-950/40 text-violet-300 border border-violet-800/30">{{ g }}</span>
                  <span v-for="p in rec.platforms.slice(0, 3)" :key="p" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700/50">{{ p }}</span>
                </div>

                <!-- Summary -->
                <div v-if="rec.summary || rec.summaryEs" class="bg-slate-950/60 rounded-xl p-4 border border-slate-800/60">
                  <p class="text-sm text-slate-300 leading-relaxed">{{ rec.summaryEs ?? rec.summary }}</p>
                </div>

                <!-- Factor breakdown -->
                <div v-if="selectedPreset === 'COMPLETIONIST' || selectedPreset === 'BALANCED'">
                  <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Desglose de factores</p>
                  <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <div v-for="[key, val] in Object.entries(rec.factors).sort(([,a],[,b]) => b - a)" :key="key" class="bg-slate-950/60 rounded-xl p-3 border border-slate-800/60">
                      <div class="flex items-center justify-between mb-2">
                        <span class="text-xs text-slate-400 capitalize">{{ FactorLabels[key] }}</span>
                        <span class="text-xs font-bold text-slate-200">{{ (val * 100).toFixed(0) }}%</span>
                      </div>
                      <div class="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div class="h-full rounded-full transition-all duration-500" :style="{ width: (val * 100) + '%' }"
                             :class="val > 0.7 ? 'bg-violet-400' : val > 0.4 ? 'bg-indigo-400' : 'bg-slate-600'"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
        </div>
      </div>
    </div>
  </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { PresetLabels, FactorLabels, PresetCode } from '@nextquest/shared-types';

interface Recommendation {
  gameId: string;
  title: string;
  score: number;
  factors: Record<string, number>;
  explanation: string;
  durationMainHours: number | null;
  stores: string[];
  steamDeck: string | null;
  coverUrl: string | null;
  releaseYear: number | null;
  summary: string | null;
  summaryEs: string | null;
  genres: string[];
  platforms: string[];
  aggregatedRating: number | null;
}

const { fetchApi } = useApi();

const presetOrder = [
  PresetCode.HIGHEST_SCORE,
  PresetCode.SHORTEST,
  PresetCode.NEWEST,
  PresetCode.OLDEST,
  PresetCode.BACKLOG_CLEANUP,
  PresetCode.COMPLETIONIST,
  PresetCode.BALANCED,
];
const presets = presetOrder.map((code) => ({ code, label: PresetLabels[code] }));

const presetDescriptions: Record<PresetCode, { title: string; description: string }> = {
  [PresetCode.HIGHEST_SCORE]: {
    title: 'Con mayor puntuacion',
    description: 'Los juegos mejor evaluados por la critica (IGDB). Sin formulas: solo rating puro.',
  },
  [PresetCode.SHORTEST]: {
    title: 'Mas cortos',
    description: 'Los juegos mas rapidos de terminar. Ideal para huecos de tiempo limitado.',
  },
  [PresetCode.NEWEST]: {
    title: 'Mas nuevos',
    description: 'Lanzamientos mas recientes primero. Para estar al dia con lo ultimo.',
  },
  [PresetCode.OLDEST]: {
    title: 'Mas antiguos',
    description: 'Los juegos mas viejos de tu backlog primero. Para que no se queden olvidados.',
  },
  [PresetCode.BACKLOG_CLEANUP]: {
    title: 'Limpieza',
    description: 'Maxima puntuacion por hora invertida. Ideal para barrer el backlog rapidamente.',
  },
  [PresetCode.COMPLETIONIST]: {
    title: 'Completista',
    description: 'Prioriza juegos que mas probablemente termines, basado en tu historial y rating.',
  },
  [PresetCode.BALANCED]: {
    title: 'Balanceado',
    description: 'El algoritmo completo: duracion, generos, antiguedad, prioridad, variedad y completitud.',
  },
};

const selectedPreset = ref<PresetCode>(PresetCode.HIGHEST_SCORE);
const recommendations = ref<Recommendation[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);
const expanded = reactive<Record<string, boolean>>({});


async function fetchRecommendations() {
  isLoading.value = true;
  error.value = null;
  try {
    const data = await fetchApi<Recommendation[]>(`/recommend?preset=${selectedPreset.value}`);
    recommendations.value = data;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error al obtener recomendaciones';
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  fetchRecommendations();
});

</script>
