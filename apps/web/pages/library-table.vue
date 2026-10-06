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
        <NuxtLink to="/stats" class="text-sm text-slate-400 hover:text-violet-300 transition">Estadísticas</NuxtLink>
      </div>
    </div>

    <!-- Search + filters -->
    <div class="flex flex-wrap items-center gap-3 mb-4">
      <div class="relative flex-1 min-w-[200px] max-w-md">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input
          ref="searchInput"
          v-model="searchQuery"
          type="text"
          placeholder="Buscar... (Ctrl+K)"
          class="w-full pl-9 pr-4 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:border-violet-500/50 focus:outline-none transition"
        />
      </div>
      <div class="relative status-filter-dropdown">
        <button
          @click="showStatusFilter = !showStatusFilter"
          class="px-3 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-slate-300 hover:border-slate-700 transition flex items-center gap-2"
        >
          <span>Estados</span>
          <span v-if="statusFilter.length" class="text-xs px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300">{{ statusFilter.length }}</span>
          <svg class="w-3 h-3 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
        </button>
        <div
          v-if="showStatusFilter"
          class="absolute top-full mt-1 left-0 z-20 min-w-[160px] bg-slate-900 border border-slate-700 rounded-lg shadow-xl p-2 space-y-1"
        >
          <label class="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300">
            <input
              type="checkbox"
              :checked="statusFilter.length === STATUSES.length"
              @change="toggleAllStatuses"
              class="accent-violet-500 w-3.5 h-3.5"
            />
            Todos
          </label>
          <div class="border-t border-slate-800 my-1"></div>
          <label
            v-for="s in STATUSES"
            :key="s"
            class="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300"
          >
            <input
              type="checkbox"
              v-model="statusFilter"
              :value="s"
              class="accent-violet-500 w-3.5 h-3.5"
            />
            <span class="w-2 h-2 rounded-full" :class="statusDotColor(s)"></span>
            {{ statusLabel(s) }}
          </label>
        </div>
      </div>
      <div class="relative price-filter-dropdown">
        <button
          @click="showPriceFilter = !showPriceFilter"
          class="px-3 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-slate-300 hover:border-slate-700 transition flex items-center gap-2"
        >
          <span>Precio</span>
          <span v-if="priceFilter !== 'all'" class="text-xs px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300">{{ priceFilter === 'free' ? 'Gratis' : 'Pagado' }}</span>
          <svg class="w-3 h-3 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
        </button>
        <div
          v-if="showPriceFilter"
          class="absolute top-full mt-1 left-0 z-20 min-w-[160px] bg-slate-900 border border-slate-700 rounded-lg shadow-xl p-2 space-y-1"
        >
          <label class="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300">
            <input type="radio" v-model="priceFilter" name="price-filter" value="all" class="accent-violet-500 w-3.5 h-3.5" />
            Todos
          </label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300">
            <input type="radio" v-model="priceFilter" name="price-filter" value="free" class="accent-violet-500 w-3.5 h-3.5" />
            Gratis
          </label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300">
            <input type="radio" v-model="priceFilter" name="price-filter" value="paid" class="accent-violet-500 w-3.5 h-3.5" />
            Pagado
          </label>
        </div>
      </div>
      <div class="relative steamdeck-filter-dropdown">
        <button
          @click="showSteamDeckFilter = !showSteamDeckFilter"
          class="px-3 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-slate-300 hover:border-slate-700 transition flex items-center gap-2"
        >
          <span>Steam Deck</span>
          <span v-if="steamDeckFilter !== 'all'" class="text-xs px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300">{{ steamDeckFilter === 'unset' ? 'Sin marcar' : steamDeckFilter }}</span>
          <svg class="w-3 h-3 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
        </button>
        <div
          v-if="showSteamDeckFilter"
          class="absolute top-full mt-1 left-0 z-20 min-w-[160px] bg-slate-900 border border-slate-700 rounded-lg shadow-xl p-2 space-y-1"
        >
          <label class="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300">
            <input type="radio" v-model="steamDeckFilter" name="steamdeck-filter" value="all" class="accent-violet-500 w-3.5 h-3.5" />
            Todos
          </label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300">
            <input type="radio" v-model="steamDeckFilter" name="steamdeck-filter" value="Si" class="accent-violet-500 w-3.5 h-3.5" />
            Si
          </label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300">
            <input type="radio" v-model="steamDeckFilter" name="steamdeck-filter" value="No" class="accent-violet-500 w-3.5 h-3.5" />
            No
          </label>
          <label class="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300">
            <input type="radio" v-model="steamDeckFilter" name="steamdeck-filter" value="unset" class="accent-violet-500 w-3.5 h-3.5" />
            Sin marcar
          </label>
        </div>
      </div>
      <div class="relative">
        <select v-model="sortBy" class="pl-3 pr-10 py-2 bg-slate-900/80 border border-slate-800 rounded-lg text-sm text-slate-300 focus:border-violet-500/50 focus:outline-none transition appearance-none">
          <option value="title">Titulo</option>
          <option value="rating">Nota</option>
          <option value="duration">Duracion</option>
          <option value="ratio">Ratio</option>
          <option value="year">Año</option>
          <option value="status">Estado</option>
          <option value="store">Tienda</option>
        </select>
        <svg class="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
      </div>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-slate-800 bg-slate-900/80">
            <th class="text-left px-3 py-2.5 w-1/3"><div class="h-3 bg-slate-800 rounded w-20 animate-pulse"/></th>
            <th class="text-center px-3 py-2.5 w-20"><div class="h-3 bg-slate-800 rounded w-10 mx-auto animate-pulse"/></th>
            <th class="text-center px-3 py-2.5 w-16"><div class="h-3 bg-slate-800 rounded w-8 mx-auto animate-pulse"/></th>
            <th class="text-center px-3 py-2.5 w-20"><div class="h-3 bg-slate-800 rounded w-10 mx-auto animate-pulse"/></th>
            <th class="text-center px-3 py-2.5 w-16"><div class="h-3 bg-slate-800 rounded w-8 mx-auto animate-pulse"/></th>
            <th class="text-left px-3 py-2.5 w-24"><div class="h-3 bg-slate-800 rounded w-16 animate-pulse"/></th>
            <th class="text-left px-3 py-2.5 w-28"><div class="h-3 bg-slate-800 rounded w-16 animate-pulse"/></th>
            <th class="text-left px-3 py-2.5 min-w-[160px]"><div class="h-3 bg-slate-800 rounded w-24 animate-pulse"/></th>
            <th class="text-center px-3 py-2.5 w-20"><div class="h-3 bg-slate-800 rounded w-12 mx-auto animate-pulse"/></th>
            <th class="text-center px-3 py-2.5 w-20"><div class="h-3 bg-slate-800 rounded w-12 mx-auto animate-pulse"/></th>
            <th class="text-center px-3 py-2.5 w-16"><div class="h-3 bg-slate-800 rounded w-8 mx-auto animate-pulse"/></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="n in 5" :key="n" class="border-b border-slate-800/60">
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-full animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-16 mx-auto animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-10 mx-auto animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-16 mx-auto animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-10 mx-auto animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-full animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-full animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-full animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-16 mx-auto animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-16 mx-auto animate-pulse"/></td>
            <td class="px-3 py-2"><div class="h-8 bg-slate-800 rounded w-10 mx-auto animate-pulse"/></td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Error -->
    <div v-else-if="libraryStore.error" class="p-6 rounded-xl bg-rose-950/30 border border-rose-800/50 text-center">
      <p class="text-rose-400 font-medium mb-1">No se pudo cargar la biblioteca</p>
      <p class="text-rose-300/70 text-sm">{{ libraryStore.error }}</p>
      <button
        @click="fetchAll"
        class="mt-4 px-4 py-2 bg-rose-900/50 hover:bg-rose-800/50 text-rose-200 text-sm rounded-lg transition"
      >
        Reintentar
      </button>
    </div>

    <!-- Table -->
    <div v-else-if="filteredEntries.length" class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-slate-800 bg-slate-900/80">
            <th class="text-left px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap">Juego</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-20">Año</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-16">Nota</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-20">Duracion</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-16">Ratio</th>
            <th class="text-left px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-24">Tienda</th>
            <th class="text-left px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-28">Estado</th>
            <th class="text-left px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap min-w-[160px]">Comentario</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-20">SteamDeck</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-20">Gratis</th>
            <th class="text-center px-3 py-2.5 font-semibold text-slate-400 uppercase tracking-wider text-xs whitespace-nowrap w-16">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="entry in filteredEntries"
            :key="entry.id"
            class="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors"
          >
            <!-- Title (editable) + link to detail -->
            <td class="px-3 py-2">
              <div class="flex items-center gap-1.5">
                <input
                  v-model="entry.game.title"
                  type="text"
                  class="flex-1 min-w-0 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-sm text-slate-200 font-medium focus:border-violet-500/50 focus:outline-none transition"
                  @change="saveField(entry.id, { title: entry.game.title })"
                />
                <NuxtLink :to="`/game/${entry.gameId}`" class="shrink-0 text-slate-500 hover:text-violet-400 transition" title="Ver detalle">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-0L10 14"/></svg>
                </NuxtLink>
              </div>
            </td>

            <!-- Release Year (editable) -->
            <td class="px-3 py-2 text-center">
              <input
                v-model.number="entry.game.releaseYear"
                type="number"
                min="1970" max="2030" step="1"
                placeholder="-"
                class="w-16 px-1.5 py-1 bg-slate-950 border border-slate-800 rounded text-center text-slate-300 text-xs focus:border-violet-500/50 focus:outline-none transition"
                @change="saveField(entry.id, { releaseYear: entry.game.releaseYear })"
              />
            </td>

            <!-- Rating (editable, persisted on the game) -->
            <td class="px-3 py-2 text-center">
              <input
                :value="entry.game.aggregatedRating != null ? (entry.game.aggregatedRating / 10).toFixed(1) : ''"
                type="number"
                min="0" max="10" step="0.1"
                placeholder="-"
                class="w-14 px-1.5 py-1 bg-slate-950 border border-slate-800 rounded text-center text-amber-400 font-semibold text-xs focus:border-violet-500/50 focus:outline-none transition"
                @change="saveRating(entry.id, $event)"
              />
            </td>

            <!-- Duration (editable) -->
            <td class="px-3 py-2 text-center">
              <input
                v-model.number="entry.hoursTotal"
                type="number"
                min="0" step="1"
                :placeholder="entry.game.durationMainHours ? entry.game.durationMainHours.toFixed(0) : '-'"
                class="w-16 px-1.5 py-1 bg-slate-950 border border-slate-800 rounded text-center text-slate-300 text-xs focus:border-violet-500/50 focus:outline-none transition"
                @change="saveField(entry.id, { hoursTotal: entry.hoursTotal, durationSource: 'MANUAL' })"
              />
            </td>

            <!-- Ratio -->
            <td class="px-3 py-2 text-center text-slate-400 text-xs">
              {{ entry.game.aggregatedRating && effectiveDuration(entry) ? (entry.game.aggregatedRating / 10 / effectiveDuration(entry)!).toFixed(2) : '-' }}
            </td>

            <!-- Tienda (stores editable dropdown) -->
            <td class="px-3 py-2 store-dropdown" @click.stop>
              <button
                :data-store-btn="entry.id"
                @click="openStoreDropdownFor(entry.id)"
                class="w-full text-left px-2 py-1 bg-slate-950 border border-slate-800 rounded text-xs text-slate-300 hover:border-slate-600 transition truncate"
              >
                {{ selectedStores[entry.id]?.length ? selectedStores[entry.id].map((code: string) => storeLabel(code)).join(', ') : '-' }}
              </button>
            </td>

            <!-- Status (editable select) -->
            <td class="px-3 py-2">
              <div class="relative">
                <select
                  v-model="entry.status"
                  class="w-full px-2 pr-6 py-1 border rounded text-xs focus:border-violet-500/50 focus:outline-none transition appearance-none cursor-pointer font-medium"
                  :class="statusBadgeClass(entry.status)"
                  @change="saveField(entry.id, { status: entry.status })"
                >
                  <option v-for="s in STATUSES" :key="s" :value="s">{{ statusLabel(s) }}</option>
                </select>
                <svg class="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 opacity-60 pointer-events-none" :class="statusTextColor(entry.status)" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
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

            <!-- Gratis (editable select) -->
            <td class="px-3 py-2 text-center">
              <div class="relative inline-block">
                <select
                  v-model="entry.isFree"
                  class="px-1.5 pr-5 py-1 bg-slate-950 border border-slate-800 rounded text-xs focus:border-violet-500/50 focus:outline-none transition appearance-none cursor-pointer"
                  :class="entry.isFree ? 'text-emerald-400' : 'text-amber-400'"
                  @change="saveField(entry.id, { isFree: entry.isFree })"
                >
                  <option :value="true">Gratis</option>
                  <option :value="false">Pagado</option>
                </select>
                <svg class="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
              </div>
            </td>

            <!-- Actions -->
            <td class="px-3 py-2 text-center">
              <button
                @click="confirmRemove(entry.id)"
                class="text-red-400 hover:text-red-300 transition"
                title="Eliminar"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </td>

          </tr>
        </tbody>
      </table>
    </div>

    <!-- Empty -->
    <div v-else class="text-center py-16 px-6 rounded-xl border border-dashed border-slate-800 bg-slate-900/30">
      <svg class="w-12 h-12 mx-auto text-slate-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
      <p class="text-slate-300 font-medium">No hay juegos que mostrar</p>
      <p class="text-slate-500 text-sm mt-1">Prueba a cambiar los filtros o añadir un juego nuevo.</p>
      <NuxtLink to="/search" class="inline-block mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg transition">
        Añadir juego
      </NuxtLink>
    </div>

    <!-- Fixed store dropdown -->
    <div
      v-if="activeStoreDropdown"
      class="fixed z-50 min-w-[140px] w-max bg-slate-900 border border-slate-700 rounded-lg shadow-xl p-2 space-y-1"
      :style="{ top: `${activeStoreDropdown.top}px`, left: `${activeStoreDropdown.left}px` }"
      @click.stop
    >
      <label
        v-for="code in STORE_CODES"
        :key="code"
        class="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-800 cursor-pointer text-xs text-slate-300 whitespace-nowrap"
      >
        <input
          type="checkbox"
          :value="code"
          v-model="selectedStores[activeStoreDropdown.entryId]"
          @change="saveField(activeStoreDropdown.entryId, { storeCodes: selectedStores[activeStoreDropdown.entryId] })"
          class="accent-violet-500"
        />
        {{ storeLabel(code) }}
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { LibraryStatusConfig } from '@nextquest/shared-types';
import { useApi } from '../composables/useApi';
import { useLibraryStore } from '../stores/library.store';
import { useStoreLabel } from '../composables/useStoreLabel';
import { useToast } from '../composables/useToast';

interface LibraryEntry {
  id: string;
  gameId: string;
  status: string;
  hoursPlayed: number | null;
  hoursTotal: number | null;
  durationSource: string | null;
  playingDevice: string | null;
  steamDeck: string | null;
  isFree: boolean;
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
const libraryStore = useLibraryStore();

const STATUSES = ['BACKLOG', 'IN_PROGRESS', 'COMPLETED', 'ABANDONED', 'WISHLIST', 'OCCASIONAL'] as const;
const allEntries = computed(() => libraryStore.entries);
const loading = ref(true);
const searchQuery = ref('');
const searchInput = ref<HTMLInputElement | null>(null);
const statusFilter = ref<string[]>([...STATUSES]);
const showStatusFilter = ref(false);
const priceFilter = ref<'all' | 'free' | 'paid'>('all');
const steamDeckFilter = ref<'all' | 'Si' | 'No' | 'unset'>('all');
const showPriceFilter = ref(false);
const showSteamDeckFilter = ref(false);
const sortBy = ref('title');
const selectedStores = ref<Record<string, string[]>>({});
const activeStoreDropdown = ref<{ entryId: string; top: number; left: number } | null>(null);
const { storeLabel, STORE_CODES } = useStoreLabel();
const { push: toast } = useToast();

function openStoreDropdownFor(entryId: string) {
  const btn = document.querySelector(`[data-store-btn="${entryId}"]`) as HTMLElement | null;
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  activeStoreDropdown.value = { entryId, top: rect.bottom + 4, left: rect.left };
}

function effectiveDuration(entry: LibraryEntry): number | null {
  return entry.hoursTotal ?? entry.game.durationMainHours ?? null;
}

const filteredEntries = computed(() => {
  let result = [...allEntries.value];

  const q = searchQuery.value.trim().toLowerCase();
  if (q) result = result.filter(e => e.game.title.toLowerCase().includes(q));

  result = result.filter(e => statusFilter.value.includes(e.status));

  if (priceFilter.value === 'free') result = result.filter(e => e.isFree);
  else if (priceFilter.value === 'paid') result = result.filter(e => !e.isFree);

  if (steamDeckFilter.value === 'Si') result = result.filter(e => e.steamDeck === 'Si');
  else if (steamDeckFilter.value === 'No') result = result.filter(e => e.steamDeck === 'No');
  else if (steamDeckFilter.value === 'unset') result = result.filter(e => !e.steamDeck);

  result.sort((a, b) => {
    switch (sortBy.value) {
      case 'rating': return ((b.game.aggregatedRating || 0) / 10) - ((a.game.aggregatedRating || 0) / 10);
      case 'duration': return (effectiveDuration(b) || 0) - (effectiveDuration(a) || 0);
      case 'ratio': {
        const ratioA = a.game.aggregatedRating && effectiveDuration(a) ? (a.game.aggregatedRating / 10) / effectiveDuration(a)! : 0;
        const ratioB = b.game.aggregatedRating && effectiveDuration(b) ? (b.game.aggregatedRating / 10) / effectiveDuration(b)! : 0;
        return ratioB - ratioA;
      }
      case 'year': return (b.game.releaseYear || 0) - (a.game.releaseYear || 0);
      case 'status': return a.status.localeCompare(b.status);
      case 'store': {
        const storeA = a.stores.map(s => s.storeCode).sort().join(',') || '';
        const storeB = b.stores.map(s => s.storeCode).sort().join(',') || '';
        return storeA.localeCompare(storeB);
      }
      default: return a.game.title.localeCompare(b.game.title);
    }
  });

  return result;
});

function statusLabel(status: string) {
  return LibraryStatusConfig[status]?.label ?? status;
}

function statusDotColor(status: string) {
  const map: Record<string, string> = {
    BACKLOG: 'bg-slate-400',
    IN_PROGRESS: 'bg-emerald-400',
    COMPLETED: 'bg-sky-400',
    ABANDONED: 'bg-rose-400',
    WISHLIST: 'bg-amber-400',
    OCCASIONAL: 'bg-teal-400',
  };
  return map[status] || 'bg-slate-400';
}

function toggleAllStatuses() {
  if (statusFilter.value.length === STATUSES.length) {
    statusFilter.value = [];
  } else {
    statusFilter.value = [...STATUSES];
  }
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

function statusBadgeClass(status: string) {
  const map: Record<string, string> = {
    BACKLOG: 'bg-slate-800/50 border-slate-700 text-slate-300',
    IN_PROGRESS: 'bg-emerald-950/40 border-emerald-800/50 text-emerald-400',
    COMPLETED: 'bg-sky-950/40 border-sky-800/50 text-sky-400',
    ABANDONED: 'bg-rose-950/40 border-rose-800/50 text-rose-400',
    WISHLIST: 'bg-amber-950/40 border-amber-800/50 text-amber-400',
    OCCASIONAL: 'bg-teal-950/40 border-teal-800/50 text-teal-400',
  };
  return map[status] || 'bg-slate-800/50 border-slate-700 text-slate-300';
}

async function fetchAll() {
  loading.value = true;
  try {
    await libraryStore.fetchLibrary();
    selectedStores.value = {};
    for (const entry of libraryStore.entries) {
      selectedStores.value[entry.id] = entry.stores.map((s: { storeCode: string }) => s.storeCode);
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

async function saveRating(entryId: string, e: Event) {
  const input = e.target as HTMLInputElement;
  const raw = input.value.trim();
  const parsed = Number(raw);
  const rating = raw === '' || Number.isNaN(parsed)
    ? null
    : Math.min(10, Math.max(0, parsed)) * 10;
  input.value = rating != null ? (rating / 10).toFixed(1) : '';
  await saveField(entryId, { aggregatedRating: rating });
}

async function saveField(entryId: string, updates: Record<string, any>) {
  try {
    await libraryStore.updateEntry(entryId, updates);
    toast('Guardado', 'success', 2000);
  } catch (e) {
    console.error('Error saving:', e);
    toast('Error al guardar', 'error', 3000);
  }
}

async function confirmRemove(entryId: string) {
  const entry = allEntries.value.find(e => e.id === entryId);
  const title = entry?.game.title ?? 'este juego';
  if (confirm(`¿Eliminar "${title}" de la biblioteca?`)) {
    await libraryStore.removeEntry(entryId);
  }
}

function closeStoreDropdownOnOutside(e: Event) {
  const target = e.target as HTMLElement;
  if (!target.closest('.store-dropdown')) {
    activeStoreDropdown.value = null;
  }
  if (!target.closest('.status-filter-dropdown')) {
    showStatusFilter.value = false;
  }
  if (!target.closest('.price-filter-dropdown')) {
    showPriceFilter.value = false;
  }
  if (!target.closest('.steamdeck-filter-dropdown')) {
    showSteamDeckFilter.value = false;
  }
}

function onKeyDown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    searchInput.value?.focus();
  }
  if (e.key === 'Escape') {
    activeStoreDropdown.value = null;
    showStatusFilter.value = false;
    showPriceFilter.value = false;
    showSteamDeckFilter.value = false;
  }
}

onMounted(() => {
  fetchAll();
  document.addEventListener('click', closeStoreDropdownOnOutside);
  document.addEventListener('scroll', closeStoreDropdownOnOutside, true);
  document.addEventListener('keydown', onKeyDown);
});

onUnmounted(() => {
  document.removeEventListener('click', closeStoreDropdownOnOutside);
  document.removeEventListener('scroll', closeStoreDropdownOnOutside, true);
  document.removeEventListener('keydown', onKeyDown);
});
</script>
