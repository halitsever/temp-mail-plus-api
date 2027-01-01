<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { build, WHERE, type Choice } from './axios-timeout'

const c = reactive<Choice>({ where: 'node', method: 'get', timeout: 5, total: 30, tries: 1 })
const copied = ref(false)
const result = computed(() => build(c))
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
  <div class="at">
    <div class="at-fields">
      <label>Where does axios run?
        <select v-model="c.where"><option v-for="[id, name] in WHERE" :key="id" :value="id">{{ name }}</option></select>
      </label>
      <label>Request
        <select v-model="c.method"><option value="get">GET</option><option value="post">POST</option></select>
      </label>
      <label>{{ c.where === 'node' ? 'Longest silence, seconds' : 'Whole request, seconds' }}<input v-model.number="c.timeout" type="number" min="0.1" max="3600" step="any" /></label>
      <label v-if="c.where === 'node'">Whole request, seconds (0 for no limit)<input v-model.number="c.total" type="number" min="0" max="3600" step="any" /></label>
      <label v-if="c.method === 'get'">Tries
        <select v-model.number="c.tries"><option :value="1">1, no retry</option><option :value="2">2</option><option :value="3">3</option></select>
      </label>
    </div>
    <div aria-live="polite">
      <p v-if="!result">Enter a number of seconds up to 3,600.</p>
      <template v-else>
        <dl>
          <div v-for="[name, text] in result.cases" :key="name"><dt>{{ name }}</dt><dd>{{ text }}</dd></div>
        </dl>
        <p v-for="n in result.notes" :key="n">{{ n }}</p>
        <pre tabindex="0"><code>{{ result.code }}</code></pre>
        <button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy code' }}</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.at { margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.at-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: end; }
.at label { font-size: 0.9375rem; font-weight: 600; min-width: 0; }
.at input, .at select { display: block; width: 100%; min-height: 44px; margin-top: 6px; padding: 0 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font-size: 1rem; font-weight: 400; }
.at select { appearance: auto; }
.at button { min-height: 40px; margin-top: 12px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 6px; font-size: 0.9375rem; font-weight: 500; color: var(--ink); }
.at button:hover { border-color: var(--air-blue); }
.at :focus-visible { outline: 2px solid var(--air-blue); outline-offset: 2px; }
.at p { margin: 12px 0 0; }
.at dl { margin: 18px 0 0; }
.at dl div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 16px; padding: 8px 0; border-top: 1px solid var(--rule); }
.at dt { font-weight: 400; }
.at dd { margin: 0; font-weight: 600; }
.at pre { margin: 14px 0 0; padding: 14px; overflow-x: auto; border: 1px solid var(--rule); border-radius: 6px; background: #fff; font-size: 0.875rem; line-height: 1.6; }
.at pre code { padding: 0; background: none; color: var(--ink); }
@media (max-width: 640px) { .at { padding: 14px; } .at-fields { grid-template-columns: 1fr; } }
</style>
