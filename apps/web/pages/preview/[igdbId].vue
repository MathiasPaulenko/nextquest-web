<template>
  <div v-if="loading" class="max-w-6xl mx-auto pb-16">
    <div class="mb-4 px-4">
      <div class="h-4 w-24 bg-slate-800 rounded animate-pulse"></div>
    </div>
    <div class="flex flex-col lg:flex-row gap-8 px-4 mb-10">
      <div class="shrink-0 mx-auto lg:mx-0">
        <div class="w-56 lg:w-64 aspect-[3/4] rounded-xl bg-slate-800/60 animate-pulse"></div>
      </div>
      <div class="flex-1 min-w-0 space-y-4">
        <div class="h-9 w-2/3 bg-slate-800 rounded animate-pulse"></div>
        <div class="flex gap-2">
          <div class="h-5 w-16 bg-slate-800 rounded animate-pulse"></div>
          <div class="h-5 w-20 bg-slate-800 rounded animate-pulse"></div>
        </div>
        <div class="h-24 w-full bg-slate-800/60 rounded-xl animate-pulse"></div>
        <div class="flex gap-2">
          <div class="h-6 w-20 bg-slate-800 rounded animate-pulse"></div>
          <div class="h-6 w-24 bg-slate-800 rounded animate-pulse"></div>
        </div>
      </div>
    </div>
  </div>

  <div v-else-if="error" class="text-center py-24">
    <div class="text-red-400 mb-2">{{ error }}</div>
    <NuxtLink to="/search" class="text-violet-400 hover:text-violet-300 text-sm">
      &larr; Volver a la búsqueda
    </NuxtLink>
  </div>

  <div v-else-if="game" class="max-w-6xl mx-auto pb-16">
    <!-- Back link -->
    <div class="mb-4 px-4">
      <NuxtLink to="/search" class="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
        Buscar juegos
      </NuxtLink>
    </div>

    <!-- ===== HERO ===== -->
    <div class="flex flex-col lg:flex-row gap-8 px-4 mb-10">
      <!-- Cover -->
      <div class="shrink-0 mx-auto lg:mx-0 group">
        <div class="w-56 lg:w-64 rounded-xl overflow-hidden border border-slate-700/50 bg-slate-900 shadow-2xl shadow-black/40 transition-all duration-300 group-hover:shadow-violet-900/30 group-hover:border-violet-700/40">
          <img v-if="game.coverUrl" :src="game.coverUrl" :alt="game.title" class="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105" />
          <div v-else class="w-full aspect-[3/4] flex items-center justify-center bg-slate-800">
            <IconPlay size="lg" class="text-slate-600" />
          </div>
        </div>
      </div>

      <!-- Info principal -->
      <div class="flex-1 min-w-0">
        <h1 class="text-3xl lg:text-4xl font-extrabold text-slate-100 leading-tight mb-2">{{ game.title }}</h1>

        <!-- Subtitle -->
        <div class="flex flex-wrap items-center gap-2 mb-5 text-sm">
          <span v-if="game.releaseYear" class="text-slate-400">{{ game.releaseYear }}</span>
          <span v-if="igdb?.game_status" class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs border border-slate-700/50">{{ igdb.game_status.name }}</span>
        </div>

        <!-- Stats bar -->
        <div class="flex flex-wrap items-center gap-6 mb-5 p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
          <div v-if="game.aggregatedRating" class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700/50 flex items-center justify-center">
              <IconStar size="sm" class="text-slate-400" />
            </div>
            <div>
              <div class="text-lg font-bold text-slate-300 leading-none">{{ Math.round(game.aggregatedRating) }}</div>
              <div class="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">IGDB</div>
            </div>
          </div>
          <div v-if="igdb?.follows" class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700/50 flex items-center justify-center">
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
            </div>
            <div>
              <div class="text-lg font-bold text-slate-300 leading-none">{{ igdb.follows }}</div>
              <div class="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">Seguidores</div>
            </div>
          </div>
        </div>

        <!-- Genres -->
        <div v-if="game.genres?.length" class="flex flex-wrap gap-2 mb-5">
          <span v-for="g in game.genres" :key="g.code" class="text-xs px-3 py-1.5 rounded-lg bg-slate-800/60 text-slate-300 border border-slate-700/40">{{ g.name }}</span>
        </div>

        <!-- Platforms -->
        <div v-if="game.platforms?.length" class="flex flex-wrap gap-1.5 mb-6">
          <span v-for="p in game.platforms" :key="p.code" class="text-[10px] px-2 py-0.5 rounded-md bg-slate-900/60 text-slate-500 border border-slate-800">{{ p.name }}</span>
        </div>

        <!-- Action buttons -->
        <div class="flex flex-wrap gap-3">
          <button
            v-if="!game.dbId && !showAddForm"
            @click="openAddForm"
            class="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Añadir a mi biblioteca
          </button>
          <NuxtLink
            v-else-if="game.dbId"
            :to="`/game/${game.dbId}`"
            class="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-600/30 text-violet-300 font-medium text-sm transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            Ver detalle
          </NuxtLink>
          <NuxtLink
            to="/search"
            class="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/40 text-slate-300 font-medium text-sm transition-colors"
          >
            Seguir buscando
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Añadir a biblioteca -->
    <div v-if="showAddForm && !game.dbId" class="px-4 mb-6">
      <div class="max-w-md mx-auto rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
        <div>
          <label class="block text-xs text-slate-500 mb-1">Tienda</label>
          <StoreSelect v-model="newEntryStores" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-slate-500 mb-1">Puntuación (0-10)</label>
            <input
              v-model.number="newEntryRating"
              type="number"
              min="0"
              max="10"
              step="0.1"
              placeholder="Sin nota"
              class="w-24 px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none"
            />
            <p v-if="game.aggregatedRating" class="text-[10px] text-slate-500 mt-1">IGDB: {{ (game.aggregatedRating / 10).toFixed(1) }}</p>
          </div>
          <div>
            <label class="block text-xs text-slate-500 mb-1">Steam Deck</label>
            <select v-model="newEntrySteamDeck" class="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none">
              <option value="">-</option>
              <option value="Si">Sí</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs text-slate-500 mb-1">Precio</label>
          <select v-model="newEntryIsFree" class="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none">
            <option :value="null">Auto</option>
            <option :value="true">Gratis</option>
            <option :value="false">Pagado</option>
          </select>
        </div>

        <div class="flex gap-2 pt-1">
          <button
            @click="addToLibrary"
            :disabled="adding"
            class="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm transition-colors"
          >
            <IconSpinner v-if="adding" class="w-4 h-4" />
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            {{ adding ? 'Añadiendo...' : 'Añadir' }}
          </button>
          <button
            @click="showAddForm = false"
            class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>

    <!-- ===== MAIN CONTENT ===== -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4">
      <!-- Left column -->
      <div class="lg:col-span-2 space-y-8">
        <!-- Sinopsis -->
        <section v-if="game.summary || igdb?.storyline" class="space-y-4">
          <div v-if="game.summary" class="p-5 rounded-xl bg-slate-900/50 border border-slate-800/60">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Sinopsis</h2>
            <p class="text-sm text-slate-300 leading-relaxed">{{ game.summary }}</p>
          </div>
          <div v-if="igdb?.storyline" class="p-5 rounded-xl bg-slate-900/50 border border-slate-800/60">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Argumento</h2>
            <p class="text-sm text-slate-300 leading-relaxed">{{ igdb.storyline }}</p>
          </div>
        </section>

        <!-- Screenshots -->
        <section v-if="igdb?.screenshots?.length">
          <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Capturas de pantalla</h2>
          <div class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-3 md:overflow-visible">
            <div v-for="s in igdb.screenshots.slice(0, 6)" :key="s.id"
                 class="shrink-0 w-[85%] sm:w-[70%] md:w-auto aspect-video rounded-lg overflow-hidden border border-slate-800 bg-slate-900 hover:border-slate-600 transition-colors cursor-pointer snap-start"
                 @click="openLightbox(screenshotUrl(s.url).replace('t_screenshot_big', 't_original'))">
              <img :src="screenshotUrl(s.url)" class="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
            </div>
          </div>
        </section>

        <!-- Videos -->
        <section v-if="igdb?.videos?.length">
          <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Videos</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="v in igdb.videos" :key="v.id" class="rounded-lg overflow-hidden border border-slate-800 bg-slate-900">
              <iframe class="w-full aspect-video" :src="`https://www.youtube.com/embed/${v.video_id}`" frameborder="0" allowfullscreen />
              <p class="px-3 py-2 text-xs text-slate-400 truncate">{{ v.name }}</p>
            </div>
          </div>
        </section>
      </div>

      <!-- Right sidebar -->
      <div class="space-y-6">
        <!-- Desarrollador / Publisher -->
        <div class="space-y-4">
          <div v-if="developers.length" class="p-4 rounded-xl bg-slate-900/50 border border-slate-800/60">
            <h2 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Desarrollador</h2>
            <div class="text-sm text-slate-200">{{ developers.join(', ') }}</div>
          </div>
          <div v-if="publishers.length" class="p-4 rounded-xl bg-slate-900/50 border border-slate-800/60">
            <h2 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Publisher</h2>
            <div class="text-sm text-slate-200">{{ publishers.join(', ') }}</div>
          </div>
          <div v-if="igdb?.game_engines?.length" class="p-4 rounded-xl bg-slate-900/50 border border-slate-800/60">
            <h2 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Motor</h2>
            <div class="text-sm text-slate-200">{{ igdb.game_engines.map(e => e.name).join(', ') }}</div>
          </div>
        </div>

        <!-- Game modes -->
        <div v-if="igdb?.game_modes?.length" class="p-4 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <h2 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Modos de juego</h2>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="m in igdb.game_modes" :key="m.id" class="text-xs px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700/50">{{ m.name }}</span>
          </div>
        </div>

        <!-- Websites -->
        <div v-if="igdb?.websites?.length" class="p-4 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <h2 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Enlaces</h2>
          <div class="flex flex-wrap gap-2">
            <a v-for="w in igdb.websites" :key="w.id" :href="w.url" target="_blank" rel="noopener"
               class="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/40 text-slate-300 hover:bg-slate-700/60 hover:border-slate-600 hover:text-slate-100 transition-all">
              {{ websiteLabel(w) }}
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== FULL WIDTH ===== -->
    <div class="px-4 mt-8 space-y-8">
      <!-- Juegos similares -->
      <section v-if="igdb?.similar_games?.length">
        <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Juegos similares</h2>
        <div class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
          <div v-for="s in igdb.similar_games.slice(0, 12)" :key="s.id"
               class="shrink-0 w-32 snap-start group cursor-pointer"
               @click="navigateTo(`/preview/${s.id}`)">
            <div class="aspect-[3/4] rounded-lg overflow-hidden border border-slate-800 bg-slate-900 transition-all duration-300 group-hover:border-violet-700/40 group-hover:shadow-violet-900/20">
              <img v-if="s.cover?.url" :src="relatedCoverUrl(s.cover.url)" :alt="s.name" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
              <div v-else class="w-full h-full flex items-center justify-center bg-slate-800">
                <IconPlay size="sm" class="text-slate-600" />
              </div>
            </div>
            <p class="mt-1.5 text-xs text-slate-300 font-medium line-clamp-2 leading-tight">{{ s.name }}</p>
          </div>
        </div>
      </section>
    </div>

    <!-- Lightbox -->
    <Teleport to="body">
      <div v-if="lightboxUrl"
           class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
           @click="lightboxUrl = ''">
        <button class="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                @click.stop="lightboxUrl = ''">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
        <img :src="lightboxUrl" class="max-w-full max-h-full object-contain rounded-lg" @click.stop />
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useToast } from '../../composables/useToast';

interface IGDBData {
  storyline?: string;
  game_status?: { id: number; name: string };
  hypes?: number;
  follows?: number;
  game_modes?: { id: number; name: string }[];
  themes?: { id: number; name: string }[];
  involved_companies?: { company: { id: number; name: string }; developer?: boolean; publisher?: boolean }[];
  game_engines?: { id: number; name: string }[];
  screenshots?: { id: number; url: string }[];
  videos?: { id: number; name: string; video_id: string }[];
  websites?: { id: number; url: string; category: number }[];
  similar_games?: { id: number; name: string; cover?: { url: string }; first_release_date?: number }[];
}

interface PreviewGame {
  id: string;
  externalId: string;
  dbId?: string | null;
  title: string;
  slug: string;
  releaseYear: number | null;
  coverUrl: string | null;
  summary: string | null;
  aggregatedRating: number | null;
  genres: { code: string; name: string }[];
  platforms: { code: string; name: string }[];
  igdb?: IGDBData;
}

const route = useRoute();
const { fetchApi } = useApi();
const libraryStore = useLibraryStore();
const { push: toast } = useToast();

const game = ref<PreviewGame | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const lightboxUrl = ref('');
const adding = ref(false);
const showAddForm = ref(false);
const newEntryStores = ref<string[]>([]);
const newEntryRating = ref<number | null>(null);
const newEntrySteamDeck = ref('');
const newEntryIsFree = ref<boolean | null>(null);

const igdb = computed(() => game.value?.igdb);
const developers = computed(() =>
  igdb.value?.involved_companies?.filter(ic => ic.developer).map(ic => ic.company.name) || []
);
const publishers = computed(() =>
  igdb.value?.involved_companies?.filter(ic => ic.publisher).map(ic => ic.company.name) || []
);

function screenshotUrl(rawUrl: string) {
  return rawUrl.startsWith('//') ? `https:${rawUrl.replace('t_thumb', 't_screenshot_big')}` : rawUrl.replace('t_thumb', 't_screenshot_big');
}

function relatedCoverUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  return rawUrl.startsWith('//') ? `https:${rawUrl.replace('t_thumb', 't_cover_big')}` : rawUrl.replace('t_thumb', 't_cover_big');
}

function openLightbox(url: string) {
  lightboxUrl.value = url;
}

function websiteLabel(w: { category?: number; url: string }) {
  if (w.category) {
    const map: Record<number, string> = {
      1: 'Web oficial', 2: 'Wikia', 3: 'Wikipedia', 4: 'Facebook', 5: 'Twitter', 6: 'Twitch',
      8: 'Instagram', 9: 'YouTube', 10: 'iPhone', 11: 'iPad', 12: 'Android', 13: 'Steam',
      14: 'Reddit', 15: 'Itch', 16: 'Epic', 17: 'GOG', 18: 'Discord',
    };
    if (map[w.category]) return map[w.category];
  }
  try {
    const host = new URL(w.url).hostname.replace('www.', '');
    return host;
  } catch {
    return 'Enlace';
  }
}

async function loadGame() {
  loading.value = true;
  error.value = null;
  try {
    const data = await fetchApi<PreviewGame>(`/catalog/preview/${route.params.igdbId}`);
    game.value = data;
  } catch {
    error.value = 'No se pudo cargar la información del juego.';
  } finally {
    loading.value = false;
  }
}

function openAddForm() {
  newEntryRating.value = game.value?.aggregatedRating != null
    ? Math.round(game.value.aggregatedRating) / 10
    : null;
  showAddForm.value = true;
}

async function addToLibrary() {
  if (!game.value) return;
  adding.value = true;
  try {
    const imported = await fetchApi<PreviewGame>(`/catalog/import/${game.value.externalId}`, { method: 'POST' });
    const dbId = imported?.id || imported?.dbId;
    if (dbId) {
      const raw = newEntryRating.value as number | null | '';
      const parsed = Number(raw);
      const rating = raw === null || raw === '' || Number.isNaN(parsed)
        ? null
        : Math.min(10, Math.max(0, parsed)) * 10;
      await libraryStore.addEntry(dbId, 'BACKLOG', {
        stores: newEntryStores.value.map((code) => ({ storeCode: code })),
        aggregatedRating: rating,
        steamDeck: newEntrySteamDeck.value || null,
        isFree: newEntryIsFree.value === null ? undefined : newEntryIsFree.value,
      });
      toast('Añadido a la biblioteca', 'success');
      navigateTo(`/game/${dbId}`);
    }
  } catch {
    toast('Error al añadir a la biblioteca', 'error');
  } finally {
    adding.value = false;
  }
}

onMounted(() => {
  loadGame();
});
</script>
