<template>
  <!-- Skeleton loading -->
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
          <div class="h-6 w-16 bg-slate-800 rounded animate-pulse"></div>
        </div>
        <div class="h-24 w-full bg-slate-800/40 rounded-xl animate-pulse"></div>
      </div>
    </div>
  </div>

  <div v-else-if="error" class="text-center py-24">
    <div class="text-red-400 mb-2">{{ error }}</div>
    <NuxtLink to="/library" class="text-violet-400 hover:text-violet-300 text-sm">
      &larr; Volver a Mi Biblioteca
    </NuxtLink>
  </div>

  <div v-else-if="game" class="max-w-6xl mx-auto pb-16">
    <!-- Back link -->
    <div class="mb-4 px-4">
      <NuxtLink to="/library" class="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200 transition">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
        Mi Biblioteca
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
        <div class="flex items-start justify-between gap-4 mb-2">
          <h1 class="text-3xl lg:text-4xl font-extrabold text-slate-100 leading-tight">{{ game.title }}</h1>
          <span v-if="libraryEntry?.priority" class="shrink-0 mt-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-violet-950/60 text-violet-300 border border-violet-800/40">
            P{{ libraryEntry.priority }}
          </span>
        </div>

        <!-- Subtitle: year + status + deck -->
        <div class="flex flex-wrap items-center gap-2 mb-5 text-sm">
          <span v-if="game.releaseYear" class="text-slate-400">{{ game.releaseYear }}</span>
          <span v-if="igdb?.game_status" class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs border border-slate-700/50">{{ igdb.game_status.name }}</span>
          <span v-if="libraryEntry?.steamDeck === 'Si'" class="px-2 py-0.5 rounded-md bg-emerald-950/50 text-emerald-400 text-xs border border-emerald-800/40 flex items-center gap-1">
            <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M5.5 2C4.67 2 4 2.67 4 3.5v17c0 .83.67 1.5 1.5 1.5h13c.83 0 1.5-.67 1.5-1.5v-17c0-.83-.67-1.5-1.5-1.5h-13zm1 2h11v15h-11V4z"/></svg>
            Steam Deck
          </span>
        </div>

        <!-- Stats bar -->
        <div class="flex flex-wrap items-center justify-evenly gap-4 mb-5 p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
          <div v-if="game.aggregatedRating" class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-lg bg-amber-950/40 border border-amber-800/30 flex items-center justify-center">
              <IconStar size="sm" class="text-amber-400" />
            </div>
            <div>
              <div class="text-lg font-bold text-amber-400 leading-none">{{ (game.aggregatedRating / 10).toFixed(1) }}</div>
              <div class="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">Nota</div>
            </div>
          </div>
          <div v-if="game.releaseYear" class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700/50 flex items-center justify-center">
              <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            </div>
            <div>
              <div class="text-lg font-bold text-slate-300 leading-none">{{ game.releaseYear }}</div>
              <div class="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">Release</div>
            </div>
          </div>
          <div v-if="game.durationMainHours" class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700/50 flex items-center justify-center">
              <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <div class="text-lg font-bold text-slate-300 leading-none">{{ Math.round(game.durationMainHours) }}h</div>
              <div class="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">Duracion</div>
            </div>
          </div>
          <div v-if="libraryEntry?.status" class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-lg flex items-center justify-center" :class="statusIconBg(libraryEntry.status)">
              <svg class="w-4 h-4" :class="statusIconColor(libraryEntry.status)" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <div class="text-lg font-bold leading-none" :class="statusTextColor(libraryEntry.status)">{{ statusLabelShort(libraryEntry.status) }}</div>
              <div class="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5">Estado</div>
            </div>
          </div>
        </div>

        <!-- Genres & Platforms -->
        <div v-if="game.genres?.length" class="flex flex-wrap gap-1.5 mb-3">
          <span v-for="g in game.genres" :key="g.code" class="text-xs px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/40 text-slate-300 font-medium">{{ g.name }}</span>
        </div>
        <div v-if="game.platforms?.length" class="flex flex-wrap gap-1.5 mb-4">
          <span v-for="p in game.platforms" :key="p.code" class="text-xs px-2.5 py-1 rounded-md bg-slate-900/60 border border-slate-800 text-slate-400">{{ p.name }}</span>
        </div>

        <!-- Tags row -->
        <div class="flex flex-wrap gap-1.5 mb-5">
          <span v-for="m in igdb?.game_modes || []" :key="m.id" class="text-xs px-2 py-0.5 rounded-md bg-violet-950/30 text-violet-300/80 border border-violet-800/30">{{ m.name }}</span>
          <span v-for="t in igdb?.themes || []" :key="t.id" class="text-xs px-2 py-0.5 rounded-md bg-rose-950/20 text-rose-300/70 border border-rose-800/20">{{ t.name }}</span>
          <span v-for="p in igdb?.player_perspectives || []" :key="p.id" class="text-xs px-2 py-0.5 rounded-md bg-sky-950/20 text-sky-300/70 border border-sky-800/20">{{ p.name }}</span>
        </div>

        <!-- Links -->
        <div v-if="igdb?.websites?.length" class="flex flex-wrap gap-2">
          <a v-for="w in igdb.websites" :key="w.id" :href="w.url" target="_blank" rel="noopener"
             class="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/40 text-slate-300 hover:bg-slate-700/60 hover:border-slate-600 hover:text-slate-100 transition-all">
            <span v-html="websiteIcon(w)"></span>
            {{ websiteLabel(w) }}
          </a>
        </div>
      </div>
    </div>

    <!-- Añadir a biblioteca (si no está) -->
    <div v-if="!libraryEntry && game" class="px-4 mb-6">
      <div class="max-w-md mx-auto rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <button
          v-if="!showAddForm"
          @click="showAddForm = true"
          class="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Añadir a mi biblioteca
        </button>

        <div v-else class="space-y-3">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs text-slate-500 mb-1">Estado</label>
              <select v-model="newEntryStatus" class="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none">
                <option value="BACKLOG">Pendiente</option>
                <option value="IN_PROGRESS">Jugando</option>
                <option value="COMPLETED">Completado</option>
                <option value="ABANDONED">Abandonado</option>
                <option value="WISHLIST">Wishlist</option>
                <option value="OCCASIONAL">Ocasional</option>
              </select>
            </div>
            <div>
              <label class="block text-xs text-slate-500 mb-1">Duración (h)</label>
              <input
                v-model.number="newEntryHoursTotal"
                type="number"
                min="0"
                step="1"
                placeholder="Manual"
                class="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs text-slate-500 mb-1">Tiendas</label>
            <StoreSelect v-model="newEntryStores" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs text-slate-500 mb-1">Steam Deck</label>
              <select v-model="newEntrySteamDeck" class="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none">
                <option value="">-</option>
                <option value="Si">Sí</option>
                <option value="No">No</option>
              </select>
            </div>
            <div>
              <label class="block text-xs text-slate-500 mb-1">Precio</label>
              <select v-model="newEntryIsFree" class="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none">
                <option :value="null">Auto</option>
                <option :value="true">Gratis</option>
                <option :value="false">Pagado</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs text-slate-500 mb-1">Comentario</label>
            <textarea
              v-model="newEntryNotes"
              rows="2"
              placeholder="Notas sobre el juego..."
              class="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:border-violet-500/50 focus:outline-none resize-y"
            ></textarea>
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
    </div>

    <!-- ===== MAIN CONTENT GRID ===== -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4">
      <!-- Left column (wide) -->
      <div class="lg:col-span-2 space-y-8">

        <!-- Sinopsis / Storyline -->
        <section v-if="game.summaryEs || game.summary || igdb?.storyline" class="space-y-4">
          <div v-if="game.summaryEs || game.summary" class="p-5 rounded-xl bg-slate-900/50 border border-slate-800/60">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Sinopsis</h2>
            <p class="text-sm text-slate-300 leading-relaxed">{{ game.summaryEs || game.summary }}</p>
          </div>
          <div v-if="igdb?.storyline" class="p-5 rounded-xl bg-slate-900/50 border border-slate-800/60">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Argumento</h2>
            <p class="text-sm text-slate-300 leading-relaxed">{{ igdb.storyline }}</p>
          </div>
        </section>

        <!-- Notas personales destacadas (editable) -->
        <section v-if="libraryEntry" class="p-5 rounded-xl bg-amber-950/15 border border-amber-800/25">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
              <h2 class="text-sm font-bold text-amber-400 uppercase tracking-wider">Tus notas</h2>
            </div>
            <span v-if="savingField" class="text-xs text-slate-500 flex items-center gap-1">
              <IconSpinner class="w-3 h-3" /> Guardando...
            </span>
            <span v-if="savedFlash" class="text-xs text-emerald-400 flex items-center gap-1">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
              Guardado
            </span>
          </div>
          <textarea
            v-model="libraryEntry.notes"
            rows="3"
            placeholder="Escribe tus notas sobre el juego..."
            class="w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-600 focus:border-amber-600/50 focus:outline-none transition resize-y"
            @change="saveLibraryField('notes', libraryEntry.notes)"
          ></textarea>
        </section>

        <!-- Artworks -->
        <section v-if="igdb?.artworks?.length">
          <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Ilustraciones</h2>
          <div class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-3 md:overflow-visible">
            <div v-for="a in igdb.artworks.slice(0, 6)" :key="a.id"
                 class="shrink-0 w-[85%] sm:w-[70%] md:w-auto aspect-video rounded-lg overflow-hidden border border-slate-800 bg-slate-900 hover:border-slate-600 transition-colors cursor-pointer snap-start"
                 @click="openLightbox(artworkUrl(a.url).replace('t_thumb', 't_original'))">
              <img :src="artworkUrl(a.url)" class="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
            </div>
          </div>
        </section>

        <!-- Screenshots -->
        <section v-if="igdb?.screenshots?.length">
          <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Capturas de pantalla</h2>
          <div class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-3 md:overflow-visible">
            <div v-for="s in igdb.screenshots.slice(0, 8)" :key="s.id"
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

        <!-- DLCs & Expansiones -->
        <section v-if="igdb?.dlcs?.length || igdb?.expansions?.length" class="space-y-6">
          <div v-if="igdb?.dlcs?.length">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">DLCs</h2>
            <div class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
              <div v-for="d in igdb.dlcs" :key="d.id"
                   class="shrink-0 w-32 snap-start group cursor-pointer"
                   @click="navigateToRelated(d.id, d.name)">
                <div class="aspect-[3/4] rounded-lg overflow-hidden border border-slate-800 bg-slate-900 transition-all duration-300 group-hover:border-violet-700/40 group-hover:shadow-violet-900/20">
                  <img v-if="relatedCoverUrl(d.cover?.url)" :src="relatedCoverUrl(d.cover?.url)!" :alt="d.name" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <div v-else class="w-full h-full flex items-center justify-center bg-slate-800">
                    <IconPlay size="sm" class="text-slate-600" />
                  </div>
                </div>
                <p class="mt-1.5 text-xs text-slate-300 font-medium line-clamp-2 leading-tight">{{ d.name }}</p>
                <p v-if="relatedYear(d.first_release_date)" class="text-[10px] text-slate-500">{{ relatedYear(d.first_release_date) }}</p>
              </div>
            </div>
          </div>
          <div v-if="igdb?.expansions?.length">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Expansiones</h2>
            <div class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
              <div v-for="e in igdb.expansions" :key="e.id"
                   class="shrink-0 w-32 snap-start group cursor-pointer"
                   @click="navigateToRelated(e.id, e.name)">
                <div class="aspect-[3/4] rounded-lg overflow-hidden border border-slate-800 bg-slate-900 transition-all duration-300 group-hover:border-sky-700/40 group-hover:shadow-sky-900/20">
                  <img v-if="relatedCoverUrl(e.cover?.url)" :src="relatedCoverUrl(e.cover?.url)!" :alt="e.name" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <div v-else class="w-full h-full flex items-center justify-center bg-slate-800">
                    <IconPlay size="sm" class="text-slate-600" />
                  </div>
                </div>
                <p class="mt-1.5 text-xs text-slate-300 font-medium line-clamp-2 leading-tight">{{ e.name }}</p>
                <p v-if="relatedYear(e.first_release_date)" class="text-[10px] text-slate-500">{{ relatedYear(e.first_release_date) }}</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Right sidebar -->
      <div class="space-y-6">
        <!-- Tu biblioteca -->
        <div v-if="libraryEntry" class="p-5 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider">Tu biblioteca</h2>
            <button
              @click="removeFromLibrary"
              :disabled="removing"
              class="text-red-400 hover:text-red-300 transition disabled:opacity-50"
              title="Eliminar de la biblioteca"
            >
              <svg v-if="!removing" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              <IconSpinner v-else class="w-4 h-4" />
            </button>
          </div>
          <div class="space-y-3">
            <!-- Estado (editable) -->
            <div class="flex items-center justify-between">
              <span class="text-xs text-slate-500">Estado</span>
              <select
                v-model="libraryEntry.status"
                class="text-xs px-2 py-1 rounded-md bg-slate-950 border border-slate-800 text-slate-300 focus:border-violet-500/50 focus:outline-none transition"
                @change="saveLibraryField('status', libraryEntry.status)"
              >
                <option value="BACKLOG">Pendiente</option>
                <option value="IN_PROGRESS">Jugando</option>
                <option value="COMPLETED">Completado</option>
                <option value="ABANDONED">Abandonado</option>
                <option value="WISHLIST">Wishlist</option>
                <option value="OCCASIONAL">Ocasional</option>
              </select>
            </div>
            <!-- Nota (editable, guardada en el juego) -->
            <div class="flex items-center justify-between">
              <span class="text-xs text-slate-500">Nota</span>
              <input
                v-model.number="notaInput"
                type="number"
                min="0"
                max="10"
                step="0.1"
                placeholder="-"
                class="w-16 px-1.5 py-1 bg-slate-950 border border-slate-800 rounded text-right text-sm text-amber-400 font-semibold focus:border-violet-500/50 focus:outline-none transition"
                @change="saveNota"
              />
            </div>
            <!-- Steam Deck (editable) -->
            <div class="flex items-center justify-between">
              <span class="text-xs text-slate-500">Steam Deck</span>
              <select
                v-model="libraryEntry.steamDeck"
                class="text-xs px-2 py-1 rounded-md bg-slate-950 border border-slate-800 text-slate-300 focus:border-violet-500/50 focus:outline-none transition"
                @change="saveLibraryField('steamDeck', libraryEntry.steamDeck || null)"
              >
                <option value="">-</option>
                <option value="Si">Sí</option>
                <option value="No">No</option>
              </select>
            </div>
            <!-- Horas totales (editable) -->
            <div class="flex items-center justify-between">
              <span class="text-xs text-slate-500">Horas totales</span>
              <div class="flex items-center gap-2">
                <input
                  v-model.number="libraryEntry.hoursTotal"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="-"
                  class="w-16 px-1.5 py-1 bg-slate-950 border border-slate-800 rounded text-right text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none transition"
                  @change="saveLibraryField('hoursTotal', libraryEntry.hoursTotal)"
                />
                <span class="text-xs text-slate-500">h</span>
                <span
                  v-if="libraryEntry.durationSource"
                  class="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400"
                  :title="`Duración: ${libraryEntry.durationSource}`"
                >
                  {{ libraryEntry.durationSource === 'MANUAL' ? 'M' : libraryEntry.durationSource === 'HLTB' ? 'H' : libraryEntry.durationSource }}
                </span>
              </div>
            </div>
            <div v-if="libraryEntry.playingDevice" class="flex items-center justify-between">
              <span class="text-xs text-slate-500">Dispositivo</span>
              <span class="text-sm text-slate-300">{{ libraryEntry.playingDevice }}</span>
            </div>
            <!-- Tienda (editable) -->
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs text-slate-500 shrink-0">Tienda</span>
              <StoreSelect v-model="editStores" class="w-40" @change="saveStores" />
            </div>
            <!-- Precio (editable) -->
            <div class="flex items-center justify-between">
              <span class="text-xs text-slate-500">Precio</span>
              <select
                v-model="libraryEntry.isFree"
                class="text-xs px-2 py-1 rounded-md bg-slate-950 border border-slate-800 focus:border-violet-500/50 focus:outline-none transition"
                :class="libraryEntry.isFree ? 'text-emerald-400' : 'text-amber-400'"
                @change="saveLibraryField('isFree', libraryEntry.isFree)"
              >
                <option :value="true">Gratis</option>
                <option :value="false">Pagado</option>
              </select>
            </div>
            <div class="pt-3 border-t border-slate-800/50 space-y-2">
              <div v-if="libraryEntry.addedAt" class="flex items-center justify-between">
                <span class="text-xs text-slate-500">Añadido</span>
                <span class="text-xs text-slate-400">{{ new Date(libraryEntry.addedAt).toLocaleDateString('es-ES') }}</span>
              </div>
              <div v-if="libraryEntry.startedAt" class="flex items-center justify-between">
                <span class="text-xs text-slate-500">Iniciado</span>
                <span class="text-xs text-slate-400">{{ new Date(libraryEntry.startedAt).toLocaleDateString('es-ES') }}</span>
              </div>
              <div v-if="libraryEntry.completedAt" class="flex items-center justify-between">
                <span class="text-xs text-slate-500">Completado</span>
                <span class="text-xs text-slate-400">{{ new Date(libraryEntry.completedAt).toLocaleDateString('es-ES') }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Companias & Motor -->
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

        <!-- Clasificacion por edad -->
        <div v-if="igdb?.age_ratings?.length" class="p-4 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <h2 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Clasificacion</h2>
          <div class="flex flex-wrap gap-2">
            <span v-for="a in igdb.age_ratings" :key="a.id" class="text-xs px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700/50 font-medium">{{ ageRatingLabel(a) }}</span>
          </div>
        </div>

        <!-- Fechas de lanzamiento -->
        <div v-if="igdb?.release_dates?.length" class="p-4 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <h2 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Lanzamientos</h2>
          <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
            <div v-for="r in igdb.release_dates" :key="r.id" class="flex items-center justify-between text-xs">
              <span class="text-slate-400">{{ r.platform?.name || '-' }}</span>
              <span class="text-slate-300">{{ r.human || (r.date ? new Date(r.date * 1000).toLocaleDateString('es-ES') : '-') }}</span>
            </div>
          </div>
        </div>

        <!-- IGDB Stats -->
        <div v-if="igdb?.hypes || igdb?.follows" class="p-4 rounded-xl bg-slate-900/50 border border-slate-800/60">
          <h2 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">IGDB</h2>
          <div class="space-y-2">
            <div v-if="igdb?.hypes" class="flex items-center justify-between">
              <span class="text-xs text-slate-500">Hypes</span>
              <span class="text-sm text-slate-300">{{ igdb.hypes }}</span>
            </div>
            <div v-if="igdb?.follows" class="flex items-center justify-between">
              <span class="text-xs text-slate-500">Seguidores</span>
              <span class="text-sm text-slate-300">{{ igdb.follows }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== FULL WIDTH SECTIONS ===== -->
    <div class="px-4 mt-8 space-y-8">

      <!-- Juegos similares -->
      <section v-if="igdb?.similar_games?.length">
        <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Juegos similares</h2>
        <div class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
          <div v-for="s in igdb.similar_games.slice(0, 12)" :key="s.id"
               class="shrink-0 w-32 snap-start group cursor-pointer"
               @click="navigateToRelated(s.id, s.name)">
            <div class="aspect-[3/4] rounded-lg overflow-hidden border border-slate-800 bg-slate-900 transition-all duration-300 group-hover:border-violet-700/40 group-hover:shadow-violet-900/20">
              <img v-if="relatedCoverUrl(s.cover?.url)" :src="relatedCoverUrl(s.cover?.url)!" :alt="s.name" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
              <div v-else class="w-full h-full flex items-center justify-center bg-slate-800">
                <IconPlay size="sm" class="text-slate-600" />
              </div>
            </div>
            <p class="mt-1.5 text-xs text-slate-300 font-medium line-clamp-2 leading-tight">{{ s.name }}</p>
            <p v-if="relatedYear(s.first_release_date)" class="text-[10px] text-slate-500">{{ relatedYear(s.first_release_date) }}</p>
          </div>
        </div>
      </section>

      <!-- Tags / Keywords -->
      <section v-if="igdb?.keywords?.length">
        <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Tags</h2>
        <div class="flex flex-wrap gap-1.5">
          <span v-for="k in igdb.keywords" :key="k.id" class="text-xs px-2.5 py-1 rounded-md bg-slate-900/40 text-slate-500 border border-slate-800 hover:text-slate-400 transition-colors">{{ k.name }}</span>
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
        <img :src="lightboxUrl" class="max-w-full max-h-full object-contain rounded-lg"
             @click.stop />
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
  total_rating?: number;
  game_modes?: { id: number; name: string }[];
  themes?: { id: number; name: string }[];
  player_perspectives?: { id: number; name: string }[];
  keywords?: { id: number; name: string }[];
  involved_companies?: { company: { id: number; name: string }; developer?: boolean; publisher?: boolean }[];
  game_engines?: { id: number; name: string }[];
  screenshots?: { id: number; url: string }[];
  artworks?: { id: number; url: string }[];
  videos?: { id: number; name: string; video_id: string }[];
  websites?: { id: number; url: string; category: number }[];
  age_ratings?: { id: number; category: number; rating: number }[];
  release_dates?: { id: number; date?: number; platform?: { id: number; name: string }; region?: number; human?: string }[];
  dlcs?: { id: number; name: string; cover?: { url: string }; first_release_date?: number }[];
  expansions?: { id: number; name: string; cover?: { url: string }; first_release_date?: number }[];
  similar_games?: { id: number; name: string; cover?: { url: string }; first_release_date?: number }[];
}

interface LibraryEntryData {
  id: string;
  status: string;
  hoursPlayed: number | null;
  hoursTotal: number | null;
  durationSource: string | null;
  playingDevice: string | null;
  steamDeck: string | null;
  isFree: boolean;
  priority: number;
  notes: string | null;
  addedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  stores: { storeCode: string }[];
}

interface GameDetail {
  id: string;
  title: string;
  coverUrl: string | null;
  releaseYear: number | null;
  aggregatedRating: number | null;
  durationMainHours: number | null;
  summary: string | null;
  summaryEs: string | null;
  genres: { code: string; name: string }[];
  platforms: { code: string; name: string }[];
  igdb?: IGDBData;
}

const route = useRoute();
const { fetchApi } = useApi();
const libraryStore = useLibraryStore();
const { push: toast } = useToast();

const game = ref<GameDetail | null>(null);
const libraryEntry = ref<LibraryEntryData | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const lightboxUrl = ref('');
const adding = ref(false);
const removing = ref(false);
const savingField = ref(false);
const savedFlash = ref(false);

const showAddForm = ref(false);
const newEntryStatus = ref('BACKLOG');
const newEntryHoursTotal = ref<number | null>(null);
const newEntryStores = ref<string[]>([]);
const newEntrySteamDeck = ref('');
const newEntryIsFree = ref<boolean | null>(null);
const newEntryNotes = ref('');
const notaInput = ref<number | null>(null);
const editStores = ref<string[]>([]);

function openLightbox(url: string) {
  lightboxUrl.value = url;
}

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

function artworkUrl(rawUrl: string) {
  return rawUrl.startsWith('//') ? `https:${rawUrl.replace('t_thumb', 't_cover_big')}` : rawUrl.replace('t_thumb', 't_cover_big');
}

function relatedCoverUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  return rawUrl.startsWith('//') ? `https:${rawUrl.replace('t_thumb', 't_cover_big')}` : rawUrl.replace('t_thumb', 't_cover_big');
}

function relatedYear(timestamp?: number): number | null {
  if (!timestamp) return null;
  return new Date(timestamp * 1000).getFullYear();
}

async function navigateToRelated(igdbId: number, name: string) {
  try {
    const results = await fetchApi<any[]>(`/catalog/search?q=${encodeURIComponent(name)}`);
    const match = results?.find((r: any) => r.id === String(igdbId));
    if (match?.dbId) {
      navigateTo(`/game/${match.dbId}`);
    } else {
      navigateTo(`/search?q=${encodeURIComponent(name)}`);
    }
  } catch {
    navigateTo(`/search?q=${encodeURIComponent(name)}`);
  }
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
  // Infer from URL
  const host = (() => { try { return new URL(w.url).hostname.replace('www.', ''); } catch { return ''; } })();
  const hostMap: Record<string, string> = {
    'store.steampowered.com': 'Steam',
    'steamcommunity.com': 'Steam',
    'twitter.com': 'Twitter',
    'x.com': 'Twitter',
    'facebook.com': 'Facebook',
    'youtube.com': 'YouTube',
    'youtu.be': 'YouTube',
    'twitch.tv': 'Twitch',
    'instagram.com': 'Instagram',
    'reddit.com': 'Reddit',
    'discord.gg': 'Discord',
    'discord.com': 'Discord',
    'en.wikipedia.org': 'Wikipedia',
    'epicgames.com': 'Epic',
    'gog.com': 'GOG',
    'itch.io': 'Itch',
    'moddb.com': 'ModDB',
  };
  if (hostMap[host]) return hostMap[host];
  return host || 'Enlace';
}

function websiteIcon(w: { category?: number; url: string }) {
  const cat = w.category;
  const host = (() => { try { return new URL(w.url).hostname.replace('www.', ''); } catch { return ''; } })();

  // Map host to category-like icon
  const hostToCat: Record<string, number> = {
    'store.steampowered.com': 13, 'steamcommunity.com': 13,
    'twitter.com': 5, 'x.com': 5,
    'facebook.com': 4, 'youtube.com': 9, 'youtu.be': 9,
    'twitch.tv': 6, 'instagram.com': 8, 'reddit.com': 14,
    'discord.gg': 18, 'discord.com': 18,
    'en.wikipedia.org': 3, 'epicgames.com': 16, 'gog.com': 17, 'itch.io': 15,
  };

  const effectiveCat = cat || hostToCat[host] || 0;

  const icons: Record<number, string> = {
    1: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9"/></svg>',
    3: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>',
    4: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"/></svg>',
    5: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    6: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/></svg>',
    8: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>',
    9: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
    13: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M11.979 0C5.678 0 .511 4.198.021 9.5C-.441 14.8 3.44 19.7 8.333 21c.279.06.396-.12.396-.27v-1.95c-2.262.27-2.724-1.35-2.724-1.35-.354-1.05-.871-1.35-.871-1.35-.71-.48.06-.48.06-.48.79.06 1.225.81 1.225.81.71 1.2 1.876.87 2.333.66.06-.51.27-.87.48-1.08-1.8-.21-3.696-.9-3.696-3.99 0-.87.3-1.59.81-2.16-.06-.21-.36-1.02.06-2.13 0 0 .66-.21 2.19.81a7.5 7.5 0 0 1 4.003 0c1.53-1.02 2.19-.81 2.19-.81.42 1.11.12 1.92.06 2.13.51.57.81 1.29.81 2.16 0 3.12-1.896 3.78-3.696 3.99.27.24.51.72.51 1.44v2.13c0 .15.12.33.396.27 4.884-1.29 8.765-6.2 8.313-11.49C23.499 4.2 18.332 0 11.979 0z"/></svg>',
    14: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 01-2.498.056l-2.602-.13v2.05l2.236.13a1.25 1.25 0 11-.112 1.04l-2.124-.1v3.146c2.704.224 4.3 1.736 4.3 3.75 0 1.772-1.696 3.483-4.3 3.75v2.5h-1.25v-2.5c-3.404-.27-4.8-1.8-4.8-3.75 0-1.95 1.396-3.48 4.8-3.75v-3.2l-2.124-.1a1.25 1.25 0 11-.112-1.04l2.236-.13v-2.05l-2.602.13a1.25 1.25 0 01-2.498-.056c0-.688.562-1.249 1.25-1.249.49 0 .913.282 1.118.69l2.736.137V4.744h1.25v2.827l2.736-.137a1.25 1.25 0 011.118-.69z"/></svg>',
    15: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></svg>',
    16: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>',
    17: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><text x="12" y="16" text-anchor="middle" font-size="8" fill="currentColor" font-weight="bold">GOG</text></svg>',
    18: '<svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>',
  };
  return icons[effectiveCat] || '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>';
}

function ageRatingLabel(a: { category: number; rating: number }) {
  const catMap: Record<number, string> = { 1: 'ESRB', 2: 'PEGI' };
  const esrbMap: Record<number, string> = {
    6: 'RP', 7: 'EC', 8: 'E', 9: 'E10', 10: 'T', 11: 'M', 12: 'AO',
  };
  const pegiMap: Record<number, string> = {
    1: '3+', 2: '7+', 3: '12+', 4: '16+', 5: '18+',
  };
  const cat = catMap[a.category] || '';
  const rating = a.category === 1 ? (esrbMap[a.rating] || a.rating) : (pegiMap[a.rating] || a.rating);
  return `${cat} ${rating}`;
}

function regionLabel(region?: number) {
  const map: Record<number, string> = {
    1: 'Europa', 2: 'Norteamérica', 3: 'Australia', 4: 'Nueva Zelanda',
    5: 'Japon', 6: 'China', 7: 'Asia', 8: 'Mundial',
  };
  return map[region || 0] || '-';
}

function statusLabelShort(status: string) {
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

function statusIconBg(status: string) {
  const map: Record<string, string> = {
    BACKLOG: 'bg-slate-800 border border-slate-700/50',
    IN_PROGRESS: 'bg-emerald-950/50 border border-emerald-800/40',
    COMPLETED: 'bg-sky-950/50 border border-sky-800/40',
    ABANDONED: 'bg-rose-950/50 border border-rose-800/40',
    WISHLIST: 'bg-amber-950/50 border border-amber-800/40',
    OCCASIONAL: 'bg-teal-950/50 border border-teal-800/40',
  };
  return map[status] || 'bg-slate-800 border border-slate-700/50';
}

function statusIconColor(status: string) {
  const map: Record<string, string> = {
    BACKLOG: 'text-slate-400',
    IN_PROGRESS: 'text-emerald-400',
    COMPLETED: 'text-sky-400',
    ABANDONED: 'text-rose-400',
    WISHLIST: 'text-amber-400',
    OCCASIONAL: 'text-teal-400',
  };
  return map[status] || 'text-slate-400';
}

function statusTextColor(status: string) {
  const map: Record<string, string> = {
    BACKLOG: 'text-slate-300',
    IN_PROGRESS: 'text-emerald-400',
    COMPLETED: 'text-sky-400',
    ABANDONED: 'text-rose-400',
    WISHLIST: 'text-amber-400',
    OCCASIONAL: 'text-teal-400',
  };
  return map[status] || 'text-slate-300';
}

async function loadGame() {
  loading.value = true;
  error.value = null;
  try {
    const [data, libData] = await Promise.all([
      fetchApi<GameDetail>(`/catalog/games/${route.params.id}/detail`),
      fetchApi<LibraryEntryData>(`/library/game/${route.params.id}`).catch(() => null),
    ]);
    game.value = data;
    libraryEntry.value = libData;
    notaInput.value = data?.aggregatedRating != null
      ? Math.round(data.aggregatedRating) / 10
      : null;
    editStores.value = libData?.stores?.map((s) => s.storeCode) || [];
  } catch {
    error.value = 'No se pudo cargar el juego.';
  } finally {
    loading.value = false;
  }
}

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
    BACKLOG: 'bg-slate-800 text-slate-300 border-slate-700',
    IN_PROGRESS: 'bg-emerald-950/50 text-emerald-400 border-emerald-800/40',
    COMPLETED: 'bg-sky-950/50 text-sky-400 border-sky-800/40',
    ABANDONED: 'bg-rose-950/50 text-rose-400 border-rose-800/40',
    WISHLIST: 'bg-amber-950/50 text-amber-400 border-amber-800/40',
    OCCASIONAL: 'bg-teal-950/50 text-teal-400 border-teal-800/40',
  };
  return map[status] || 'bg-slate-800 text-slate-300 border-slate-700';
}

async function saveLibraryField(field: string, value: any) {
  if (!libraryEntry.value) return;
  savingField.value = true;
  savedFlash.value = false;
  try {
    const updated = await libraryStore.updateEntry(libraryEntry.value.id, { [field]: value });
    libraryEntry.value = updated as any;
    savingField.value = false;
    savedFlash.value = true;
    setTimeout(() => { savedFlash.value = false; }, 2000);
  } catch (e) {
    console.error('Error saving field:', e);
    savingField.value = false;
  }
}

async function saveStores() {
  if (!libraryEntry.value) return;
  try {
    const updated = await libraryStore.updateEntry(libraryEntry.value.id, {
      storeCodes: [...editStores.value],
    });
    libraryEntry.value = updated as any;
    toast('Tiendas guardadas', 'success');
  } catch (e) {
    console.error('Error saving stores:', e);
    toast('Error al guardar las tiendas', 'error');
  }
}

async function saveNota() {
  if (!libraryEntry.value || !game.value) return;
  const raw = notaInput.value as number | null | '';
  const parsed = Number(raw);
  const rating = raw === null || raw === '' || Number.isNaN(parsed)
    ? null
    : Math.min(10, Math.max(0, parsed)) * 10;
  try {
    const updated = await libraryStore.updateEntry(libraryEntry.value.id, { aggregatedRating: rating });
    const newRating = updated?.game?.aggregatedRating ?? rating;
    game.value.aggregatedRating = newRating;
    notaInput.value = newRating != null ? Math.round(newRating) / 10 : null;
    toast('Nota guardada', 'success');
  } catch (e) {
    console.error('Error saving rating:', e);
    toast('Error al guardar la nota', 'error');
  }
}

async function addToLibrary() {
  if (!game.value) return;
  adding.value = true;
  try {
    const initial: Partial<LibraryEntryData> = {
      status: newEntryStatus.value,
      hoursTotal: newEntryHoursTotal.value,
      durationSource: newEntryHoursTotal.value !== null ? 'MANUAL' : (undefined as any),
      steamDeck: newEntrySteamDeck.value || null,
      isFree: newEntryIsFree.value === null ? undefined : newEntryIsFree.value,
      notes: newEntryNotes.value || null,
      stores: newEntryStores.value.length ? newEntryStores.value.map((code) => ({ storeCode: code })) : [],
    };
    const entry = await libraryStore.addEntry(game.value.id, newEntryStatus.value, initial);
    libraryEntry.value = entry as any;
    editStores.value = entry?.stores?.map((s) => s.storeCode) || [];
    showAddForm.value = false;
    resetAddForm();
    toast('Añadido a la biblioteca', 'success');
  } catch (e) {
    console.error('Error adding to library:', e);
    toast('Error al añadir a la biblioteca', 'error');
  } finally {
    adding.value = false;
  }
}

function resetAddForm() {
  newEntryStatus.value = 'BACKLOG';
  newEntryHoursTotal.value = null;
  newEntryStores.value = [];
  newEntrySteamDeck.value = '';
  newEntryIsFree.value = null;
  newEntryNotes.value = '';
}

async function removeFromLibrary() {
  if (!libraryEntry.value) return;
  removing.value = true;
  try {
    await libraryStore.removeEntry(libraryEntry.value.id);
    libraryEntry.value = null;
  } catch (e) {
    console.error('Error removing from library:', e);
  } finally {
    removing.value = false;
  }
}

onMounted(() => {
  loadGame();
});
</script>
