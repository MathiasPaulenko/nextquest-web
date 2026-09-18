<template>
  <div class="relative store-select">
    <button
      type="button"
      @click.stop="open = !open"
      class="w-full text-left px-2 py-1 bg-slate-950 border border-slate-800 rounded text-xs text-slate-300 hover:border-slate-600 transition flex items-center justify-between gap-2"
    >
      <span class="truncate">{{ modelValue.length ? modelValue.map(storeLabel).join(', ') : placeholder }}</span>
      <svg class="w-3 h-3 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
    </button>
    <div
      v-if="open"
      class="absolute top-full mt-1 left-0 z-20 min-w-[140px] w-max bg-slate-900 border border-slate-700 rounded-lg shadow-xl p-2 space-y-1"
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
          :checked="modelValue.includes(code)"
          class="accent-violet-500"
          @change="toggle(code)"
        />
        {{ storeLabel(code) }}
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useStoreLabel } from '../composables/useStoreLabel';

const props = withDefaults(defineProps<{
  modelValue: string[];
  placeholder?: string;
}>(), { placeholder: '-' });

const emit = defineEmits<{
  'update:modelValue': [value: string[]];
  'change': [value: string[]];
}>();

const { storeLabel, STORE_CODES } = useStoreLabel();
const open = ref(false);

function toggle(code: string) {
  const next = props.modelValue.includes(code)
    ? props.modelValue.filter((c) => c !== code)
    : [...props.modelValue, code];
  emit('update:modelValue', next);
  emit('change', next);
}

function onOutside(e: Event) {
  if (!(e.target as HTMLElement).closest('.store-select')) {
    open.value = false;
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    open.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', onOutside);
  document.addEventListener('keydown', onKey);
});

onUnmounted(() => {
  document.removeEventListener('click', onOutside);
  document.removeEventListener('keydown', onKey);
});
</script>
