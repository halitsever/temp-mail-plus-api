<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { limit, PLACES, type Place } from './size-limit'

const place = ref<Place>('nginx')
const mb = ref(20)
const copied = ref(false)
const result = computed(() => limit(place.value, mb.value))
watch(result, () => { copied.value = false })

async function copy() {
  try {
    await navigator.clipboard.writeText(result.value?.code ?? '')
    copied.value = true
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="ga">
    <div class="ga-fields">
      <label>Where does your site run?
        <select v-model="place"><option v-for="[id, name] in PLACES" :key="id" :value="id">{{ name }}</option></select>
      </label>
      <label>Largest file in MB<input v-model.number="mb" type="number" min="1" max="10000" step="1" /></label>
    </div>
    <div aria-live="polite">
      <p v-if="!result">Enter a whole number from 1 to 10,000.</p>
      <template v-else>
        <p><strong>Limit without a setting:</strong> {{ result.usual }}</p>
        <p v-if="result.stop">{{ result.stop }}</p>
        <template v-if="result.code">
          <pre><code>{{ result.code }}</code></pre>
          <button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
        </template>
        <p v-for="n in result.notes" :key="n">{{ n }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ga { margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.ga-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.ga label { font-size: 0.9375rem; font-weight: 600; min-width: 0; }
.ga input, .ga select { display: block; width: 100%; min-height: 44px; margin-top: 6px; padding: 0 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font-size: 1rem; font-weight: 400; }
.ga select { appearance: auto; }
.ga button { min-height: 40px; margin-top: 12px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 6px; font-size: 0.9375rem; font-weight: 500; color: var(--ink); }
.ga button:hover { border-color: var(--air-blue); }
.ga :focus-visible { outline: 2px solid var(--air-blue); outline-offset: 2px; }
.ga p { margin: 10px 0 0; }
.ga .ga-code { margin-top: 20px; font: 600 1.25rem/1.4 var(--vp-font-family-mono); color: var(--air-blue); }
.ga pre { margin: 14px 0 0; padding: 14px; overflow-x: auto; border: 1px solid var(--rule); border-radius: 6px; background: #fff; font-size: 0.875rem; line-height: 1.6; }
.ga pre code { padding: 0; background: none; color: var(--ink); }
@media (max-width: 640px) { .ga { padding: 14px; } .ga-fields { grid-template-columns: 1fr; } }
</style>
