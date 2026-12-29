<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { escapeFor, MEANING, specials, type Place } from './regex-escape'

const text = ref('Total: $5.00 (approx.)')
const place = ref<Place>('js')
const copied = ref(false)
const result = computed(() => escapeFor(text.value, place.value))
const found = computed(() => specials(text.value, place.value))
watch(result, () => { copied.value = false })

async function copy() {
  try {
    await navigator.clipboard.writeText(result.value.code)
    copied.value = true
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="ga">
    <label>Text you want to find<input v-model="text" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
    <label>Where will you use it?
      <select v-model="place">
        <option value="js">JavaScript, /pattern/</option>
        <option value="jsnew">JavaScript, new RegExp("pattern")</option>
        <option value="python">Python</option>
        <option value="php">PHP</option>
        <option value="java">Java</option>
        <option value="csharp">C#</option>
        <option value="grep">grep</option>
        <option value="egrep">grep -E</option>
        <option value="sed">sed</option>
      </select>
    </label>
    <div v-if="text" aria-live="polite">
      <p class="ga-code">{{ result.pattern }}</p>
      <pre><code>{{ result.code }}</code></pre>
      <button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy code' }}</button>
      <ul v-if="found.length"><li v-for="c in found" :key="c"><code>{{ c }}</code> {{ MEANING[c] }}</li></ul>
      <p v-else>Nothing in this text is special here.</p>
    </div>
  </div>
</template>

<style scoped>
.ga { display: grid; gap: 14px; margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.ga label { font-size: 0.9375rem; font-weight: 600; min-width: 0; }
.ga input, .ga select { display: block; width: 100%; min-height: 44px; margin-top: 6px; padding: 0 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font-size: 1rem; font-weight: 400; }
.ga select { appearance: auto; }
.ga > div { min-width: 0; }
.ga button { min-height: 40px; margin-top: 12px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 6px; font-size: 0.9375rem; font-weight: 500; color: var(--ink); }
.ga button:hover { border-color: var(--air-blue); }
.ga :focus-visible { outline: 2px solid var(--air-blue); outline-offset: 2px; }
.ga p { margin: 10px 0 0; }
.ga .ga-code { font: 600 1.125rem/1.5 var(--vp-font-family-mono); color: var(--air-blue); overflow-wrap: anywhere; white-space: pre-wrap; }
.ga pre { margin: 14px 0 0; padding: 14px; overflow-x: auto; border: 1px solid var(--rule); border-radius: 6px; background: #fff; font-size: 0.875rem; line-height: 1.6; }
.ga pre code { padding: 0; background: none; color: var(--ink); }
.ga ul { margin: 14px 0 0; padding: 0; list-style: none; }
.ga li { margin: 0; padding: 4px 0; font-size: 0.9375rem; }
.ga li code { margin-right: 8px; }
@media (max-width: 640px) { .ga { padding: 14px; } }
</style>
