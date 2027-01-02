<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { duration, read, SAMPLES } from './rate-limit'

const text = ref('HTTP/2 403\nx-ratelimit-limit: 60\nx-ratelimit-remaining: 0\nx-ratelimit-reset: 1500')
/** Moment of the paste. Relative waits count from here. */
const pasted = ref(0)
const now = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  text.value = SAMPLES[0].text()
  pasted.value = now.value = Date.now()
  timer = setInterval(() => { now.value = Date.now() }, 1000)
})
onBeforeUnmount(() => clearInterval(timer))

const result = computed(() => read(text.value, pasted.value))
const left = computed(() => (result.value.until ? (result.value.until.getTime() - now.value) / 1000 : 0))
const clock = computed(() => result.value.until?.toLocaleString([], { weekday: left.value > 43200 ? 'short' : undefined, hour: '2-digit', minute: '2-digit', second: '2-digit' }))

function stamp() { pasted.value = now.value = Date.now() }
function load(event: Event) {
  const sample = SAMPLES.find((s) => s.id === (event.target as HTMLSelectElement).value)
  if (sample) { text.value = sample.text(); stamp() }
}
</script>

<template>
  <div class="ra">
    <label>Response headers
      <textarea v-model="text" rows="6" spellcheck="false" autocapitalize="off" autocomplete="off" @input="stamp"></textarea>
    </label>
    <label class="ra-sample">Or try an example
      <select @change="load"><option v-for="s in SAMPLES" :key="s.id" :value="s.id">{{ s.label }}</option></select>
    </label>
    <div aria-live="polite">
      <p class="ra-title">{{ result.title }}</p>
      <p>{{ result.why }}</p>
    </div>
    <p v-if="(result.state === 'wait' || result.state === 'full') && pasted" class="ra-clock">
      <template v-if="left > 0">{{ result.state === 'full' ? 'Full again' : 'Free again' }} at {{ clock }} your time, in {{ duration(left) }}.</template>
      <template v-else>Time is up. You can send again.</template>
    </p>
    <p class="ra-note">Nothing you paste leaves this page.</p>
  </div>
</template>

<style scoped>
.ra { margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.ra label { display: block; font-size: 0.9375rem; font-weight: 600; }
.ra textarea, .ra select { display: block; width: 100%; margin-top: 6px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font-weight: 400; }
.ra textarea { padding: 12px; font: 400 1rem/1.5 var(--vp-font-family-mono); resize: vertical; }
.ra select { appearance: auto; min-height: 44px; padding: 0 12px; font-size: 1rem; }
.ra .ra-sample { margin-top: 14px; max-width: 320px; }
.ra :focus-visible { outline: 2px solid var(--air-blue); outline-offset: 2px; }
.ra p { margin: 8px 0 0; }
.ra .ra-title { margin-top: 20px; font-size: 1.25rem; font-weight: 600; line-height: 1.4; color: var(--air-blue); }
.ra .ra-clock { font-variant-numeric: tabular-nums; }
.ra .ra-note { margin-top: 14px; font-size: 0.875rem; }
@media (max-width: 640px) { .ra { padding: 14px; } .ra .ra-sample { max-width: none; } }
</style>
