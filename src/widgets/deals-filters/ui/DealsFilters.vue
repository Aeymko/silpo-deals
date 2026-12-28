<script setup lang="ts">
import { CategoryPills } from '@/features/filter-category'
import { PromotionChips } from '@/features/filter-promotion'
import { catalogMode, ModeSwitch } from '@/features/switch-mode'
</script>

<template>
  <section class="flex flex-col gap-4 pt-5">
    <div><ModeSwitch /></div>
    <CategoryPills />
    <div v-if="catalogMode === 'promo'" class="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span class="text-muted-foreground text-sm font-medium" aria-hidden="true">Типи акцій</span>
      <PromotionChips />
    </div>
  </section>
</template>
