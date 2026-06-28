<template>
  <div class="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="pointer-events-auto px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium transition-all duration-300 border"
      :class="{
        'bg-emerald-950/90 border-emerald-800 text-emerald-100': toast.type === 'success',
        'bg-rose-950/90 border-rose-800 text-rose-100': toast.type === 'error',
        'bg-slate-900/90 border-slate-700 text-slate-100': toast.type === 'info',
      }"
    >
      {{ toast.message }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from '../composables/useToast';

const { toasts } = useToast();
</script>
