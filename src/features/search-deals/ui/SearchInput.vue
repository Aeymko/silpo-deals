<script setup lang="ts">
import { Search, X } from '@lucide/vue'
import { GLASS_FIELD } from '@/shared/lib/glass'
import { cn } from '@/shared/lib/utils'
import { Input } from '@/shared/ui/input'
import { searchQuery } from '../model/search'
</script>

<template>
  <div class="relative">
    <Search
      class="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
    />
    <Input
      v-model="searchQuery"
      type="search"
      placeholder="Я шукаю…"
      autocomplete="off"
      aria-label="Пошук товарів"
      :class="cn(GLASS_FIELD, 'h-10 pr-10 pl-10 [&::-webkit-search-cancel-button]:appearance-none')"
    />
    <button
      v-if="searchQuery"
      type="button"
      class="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full transition-colors outline-none focus-visible:ring-2"
      aria-label="Очистити пошук"
      title="Очистити пошук"
      @click="searchQuery = ''"
    >
      <X class="size-4" />
    </button>
  </div>
</template>
