<script setup lang="ts">
import { computed, ref } from 'vue'
import { readBody } from './error-body'

const pretty = (v: unknown) => JSON.stringify(v, null, 2)
const samples: [string, string][] = [
  ['FastAPI', pretty({ detail: [{ type: 'missing', loc: ['body', 'price'], msg: 'Field required', input: { name: 'Lamp' } }, { type: 'int_parsing', loc: ['body', 'stock'], msg: 'Input should be a valid integer, unable to parse string as an integer', input: 'ten' }] })],
  ['Laravel, Rails', pretty({ errors: { email: ['The email has already been taken.'], password: ['The password field must be at least 8 characters.'] } })],
  ['GitHub', pretty({ message: 'Validation Failed', errors: [{ resource: 'Label', field: 'name', code: 'already_exists' }], status: '422' })],
]
const input = ref(samples[0][1])
const result = computed(() => readBody(input.value))
</script>

<template>
  <div class="ga eb">
    <label for="eb-in">Paste the answer you got with the 422</label>
    <textarea id="eb-in" v-model="input" rows="9" spellcheck="false" autocapitalize="off" autocomplete="off" />
    <div class="ga-chips"><button v-for="[name, body] in samples" :key="name" type="button" :aria-pressed="input === body" @click="input = body">{{ name }}</button></div>
    <div aria-live="polite">
      <p v-if="result.state === 'text'">This is not JSON, so there are no fields to list. Read the text itself, or ask the server for JSON with the header <code>Accept: application/json</code>.</p>
      <p v-else-if="result.state === 'cut'">This JSON is not complete. Copy all of it, from the first brace to the last.</p>
      <p v-else-if="result.state === 'json' && !result.problems.length">This answer does not say what is wrong. Compare your request with the documentation of the API, field by field.</p>
      <template v-else-if="result.problems.length">
        <p class="ga-label">{{ result.problems.length === 1 ? '1 thing to fix' : `${result.problems.length} things to fix` }}{{ result.from ? `, in the form that ${result.from} uses` : '' }}</p>
        <ul>
          <li v-for="(p, i) in result.problems" :key="i"><code v-if="p.field">{{ p.field }}</code><span>{{ p.message }}</span><b v-if="p.hint">Try: {{ p.hint }}</b></li>
        </ul>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ga { margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.ga-fields { display: grid; grid-template-columns: 1.4fr 1fr; gap: 14px; }
.ga label, .ga-label { font-size: 0.9375rem; font-weight: 600; }
.ga input { display: block; width: 100%; min-height: 44px; margin-top: 6px; padding: 0 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font-size: 1rem; font-weight: 400; }
.ga-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.ga button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 6px; font-size: 0.9375rem; font-weight: 500; color: var(--ink); }
.ga button:hover, .ga button[aria-pressed='true'] { border-color: var(--air-blue); }
.ga :focus-visible { outline: 2px solid var(--air-blue); outline-offset: 2px; }
.ga p { margin: 12px 0 0; }
.ga .ga-label { margin-top: 20px; }
.ga-out { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-top: 6px; }
.ga output { font: 600 1.25rem/1.4 var(--vp-font-family-mono); color: var(--air-blue); overflow-wrap: anywhere; }
.ga dl { margin: 16px 0 0; }
.ga dl div { display: grid; grid-template-columns: 150px 1fr; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid var(--rule); font-size: 0.9375rem; }
.ga dd { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin: 0; overflow-wrap: anywhere; }
.ga dd code { padding: 0; background: none; overflow-wrap: anywhere; }
@media (max-width: 640px) { .ga { padding: 14px; } .ga-fields, .ga dl div { grid-template-columns: 1fr; } .ga dl div { gap: 4px; } }
.eb textarea { display: block; width: 100%; margin-top: 6px; padding: 10px 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font: 0.8125rem/1.6 var(--vp-font-family-mono); resize: vertical; }
.eb ul { margin: 10px 0 0; padding: 0; list-style: none; }
.eb li { display: grid; gap: 3px; margin: 0; padding: 12px 0; border-top: 1px solid var(--rule); font-size: 0.9375rem; line-height: 1.5; }
.eb li code { justify-self: start; padding: 0; background: none; color: var(--air-blue); font-size: 1rem; font-weight: 600; overflow-wrap: anywhere; }
.eb li b { font-weight: 600; }
</style>
