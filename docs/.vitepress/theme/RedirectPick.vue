<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { pick, type After, type Server } from './redirect-pick'

const forGood = ref(false)
const after = ref<After>('page')
const server = ref<Server>('nginx')
const from = ref('/old')
const to = ref('/new')
const copied = ref(false)
const result = computed(() => pick(forGood.value, after.value, server.value, from.value, to.value))
watch(result, () => { copied.value = false })

async function copy() {
  try {
    await navigator.clipboard.writeText(result.value.snippet)
    copied.value = true
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="ga">
    <div class="ga-fields">
      <label>What is it for?
        <select v-model="after">
          <option value="page">A page that opens normally</option>
          <option value="form">After a form was sent</option>
          <option value="api">An API that gets POST or PUT</option>
        </select>
      </label>
      <label v-if="after !== 'form'">How long?
        <select v-model="forGood"><option :value="false">For now</option><option :value="true">For good</option></select>
      </label>
      <label>Old address<input v-model="from" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
      <label>New address<input v-model="to" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
      <label>Server
        <select v-model="server"><option value="nginx">nginx</option><option value="apache">Apache or .htaccess</option><option value="php">PHP</option><option value="express">Node.js with Express</option></select>
      </label>
    </div>
    <div aria-live="polite">
      <p class="ga-code">{{ result.code }} {{ result.name }}</p>
      <p>{{ result.why }}</p>
      <pre><code>{{ result.snippet }}</code></pre>
      <button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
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
