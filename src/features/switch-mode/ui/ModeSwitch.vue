<script setup lang="ts">
import { BadgePercent, LayoutGrid } from '@lucide/vue'
import { cn } from '@/shared/lib/utils'
import { catalogMode } from '../model/catalog-mode'

const MODES = [
  { value: 'promo', label: 'Акції', icon: BadgePercent },
  { value: 'all', label: 'Усі товари', icon: LayoutGrid },
] as const
</script>

<template>
  <fieldset class="glass-surface bg-glass inline-flex w-full gap-1 rounded-full p-1 sm:w-auto">
    <legend class="sr-only">Режим каталогу</legend>
    <button
      v-for="mode in MODES"
      :key="mode.value"
      type="button"
      :aria-pressed="catalogMode === mode.value"
      :class="
        cn(
          'focus-visible:ring-ring/50 inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-3',
          catalogMode === mode.value
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )
      "
      @click="catalogMode = mode.value"
    >
      <component :is="mode.icon" class="size-4" />
      {{ mode.label }}
    </button>
  </fieldset>
</template>
