<script setup lang="ts">
import { ShoppingBasket } from '@lucide/vue'
import { useScrollLock } from '@vueuse/core'
import { computed, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { downloadTotal, progress } from '@/entities/product'
import type { CatalogMode } from '@/shared/api/silpo'
import { pluralUk } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

defineProps<{ mode: CatalogMode }>()
defineEmits<{ cancel: [] }>()

const startedAt = Date.now()
const count = new Intl.NumberFormat('uk-UA')

const percent = computed(() => Math.floor((progress.value ?? 0) * 100))
const amount = computed(() => {
  if (downloadTotal.value === null) return 'Рахуємо товари…'
  const total = downloadTotal.value
  const done = Math.round((progress.value ?? 0) * total)
  return `${count.format(done)} з ${count.format(total)} ${pluralUk(total, ['товару', 'товарів', 'товарів'])}`
})
/** Extrapolated from the speed so far, once there is enough of it to go by. */
const remaining = computed(() => {
  const ratio = progress.value ?? 0
  if (ratio < 0.05) return 'Це може тривати до кількох хвилин'
  const seconds = Math.ceil(((Date.now() - startedAt) / ratio) * (1 - ratio) * 0.001)
  if (seconds < 5) return 'Майже готово'
  return seconds < 60 ? `Залишилося близько ${seconds} с` : `Залишилося близько ${Math.ceil(seconds / 60)} хв`
})

const panel = useTemplateRef('panel')
const scrollLocked = useScrollLock(document.body)
onMounted(() => {
  scrollLocked.value = true
  panel.value?.focus()
})
onBeforeUnmount(() => {
  scrollLocked.value = false
})
</script>

<template>
  <div
    ref="panel"
    role="dialog"
    aria-modal="true"
    aria-labelledby="preloader-title"
    tabindex="-1"
    class="bg-background/90 fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 p-6 text-center backdrop-blur-xl outline-none"
  >
    <span class="bg-primary text-primary-foreground grid size-24 place-items-center rounded-full sm:size-28">
      <ShoppingBasket class="size-12 animate-bounce motion-reduce:animate-none sm:size-14" />
    </span>
    <div class="flex flex-col gap-2">
      <h2 id="preloader-title" class="text-2xl font-bold tracking-tight sm:text-4xl">
        {{ mode === 'all' ? 'Завантажуємо всі товари' : 'Завантажуємо акції' }}
      </h2>
      <p v-if="mode === 'all'" class="text-muted-foreground text-base sm:text-lg">
        Це весь асортимент магазину, тому потрібен час. Не закривай сторінку.
      </p>
    </div>
    <div class="text-primary text-8xl leading-none font-bold tracking-tighter tabular-nums sm:text-9xl">
      {{ percent }}%
    </div>
    <div class="flex w-full max-w-xl flex-col gap-3">
      <div
        role="progressbar"
        aria-labelledby="preloader-title"
        :aria-valuenow="percent"
        aria-valuemin="0"
        aria-valuemax="100"
        class="bg-foreground/10 h-4 overflow-hidden rounded-full"
      >
        <div
          class="bg-primary h-full rounded-full transition-[width] duration-300"
          :style="{ width: `${percent}%` }"
        />
      </div>
      <div
        class="text-muted-foreground flex flex-wrap justify-between gap-x-4 text-sm tabular-nums sm:text-base"
      >
        <span>{{ amount }}</span>
        <span>{{ remaining }}</span>
      </div>
    </div>
    <Button v-if="mode === 'all'" variant="outline" class="h-11 rounded-full px-6" @click="$emit('cancel')">
      Повернутися до акцій
    </Button>
  </div>
</template>
