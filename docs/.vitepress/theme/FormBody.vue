<script setup lang="ts">
import { computed, ref } from 'vue'
import { decode, encode, encodedTwice, langs, snippet, toObject, toPairs, type ArrayStyle, type Lang, type NestStyle, type Pair } from './form-body'

const SAMPLE = `{
  "email": "dev+signup@example.com",
  "note": "two words & more",
  "tags": ["a", "b"],
  "address": { "city": "Izmir" }
}`

const mode = ref<'encode' | 'decode'>('encode')
const json = ref(SAMPLE)
const body = ref('email=dev%2Bsignup%40example.com&note=two+words+%26+more&tags%5B%5D=a&tags%5B%5D=b&address%5Bcity%5D=Izmir')
const arrays = ref<ArrayStyle>('repeat')
const nest = ref<NestStyle>('brackets')
const lang = ref<Lang>('curl')
const copied = ref('')

const arrayStyles: { id: ArrayStyle; label: string }[] = [
  { id: 'repeat', label: 'tags=a&tags=b' },
  { id: 'brackets', label: 'tags[]=a&tags[]=b' },
  { id: 'index', label: 'tags[0]=a&tags[1]=b' },
  { id: 'comma', label: 'tags=a,b' },
]
const nestStyles: { id: NestStyle; label: string }[] = [
  { id: 'brackets', label: 'address[city]' },
  { id: 'dots', label: 'address.city' },
]

const parsed = computed<{ pairs: Pair[]; error: string }>(() => {
  if (mode.value === 'decode') return { pairs: decode(body.value), error: '' }
  try {
    const data = JSON.parse(json.value)
    if (data === null || typeof data !== 'object' || Array.isArray(data)) return { pairs: [], error: 'Start with an object, for example {"name": "value"}. A form body needs a name for every value.' }
    return { pairs: toPairs(data, arrays.value, nest.value), error: '' }
  } catch (e) {
    return { pairs: [], error: `This is not valid JSON. ${(e as Error).message}` }
  }
})
const result = computed(() => (mode.value === 'encode' ? encode(parsed.value.pairs) : JSON.stringify(toObject(parsed.value.pairs), null, 2)))
const twice = computed(() => mode.value === 'decode' && encodedTwice(parsed.value.pairs))
const code = computed(() => snippet(lang.value, parsed.value.pairs))

async function copy(id: string, value: string) {
  try {
    await navigator.clipboard.writeText(value)
    copied.value = id
  } catch {
    copied.value = ''
  }
  setTimeout(() => (copied.value = ''), 1600)
}
</script>

<template>
  <div class="fb">
    <div class="fb-tabs" role="group" aria-label="Direction">
      <button type="button" :aria-pressed="mode === 'encode'" @click="mode = 'encode'">JSON to form body</button>
      <button type="button" :aria-pressed="mode === 'decode'" @click="mode = 'decode'">Form body to JSON</button>
    </div>

    <label v-if="mode === 'encode'" class="fb-label">JSON<textarea v-model="json" rows="7" spellcheck="false" autocapitalize="off" /></label>
    <label v-else class="fb-label">Form body, query string or URL<textarea v-model="body" rows="4" class="fb-wrap" spellcheck="false" autocapitalize="off" /></label>

    <template v-if="mode === 'encode'">
      <fieldset>
        <legend>Lists</legend>
        <label v-for="a in arrayStyles" :key="a.id" class="fb-opt"><input v-model="arrays" type="radio" name="fb-arrays" :value="a.id" /><span>{{ a.label }}</span></label>
      </fieldset>
      <fieldset>
        <legend>Nested objects</legend>
        <label v-for="n in nestStyles" :key="n.id" class="fb-opt"><input v-model="nest" type="radio" name="fb-nest" :value="n.id" /><span>{{ n.label }}</span></label>
      </fieldset>
    </template>

    <p v-if="parsed.error" class="fb-error" role="alert">{{ parsed.error }}</p>
    <template v-else>
      <div class="fb-bar">
        <span>{{ mode === 'encode' ? 'Form body' : 'JSON' }}</span>
        <button type="button" @click="copy('out', result)">{{ copied === 'out' ? 'Copied' : 'Copy' }}</button>
      </div>
      <pre class="fb-out" :class="{ 'fb-wrap': mode === 'encode' }" data-out>{{ result }}</pre>
      <p v-if="twice" class="fb-note">A value still contains percent codes after decoding, so it was probably encoded twice.</p>

      <template v-if="parsed.pairs.length">
        <div class="fb-bar">
          <span class="fb-langs"><button v-for="l in langs" :key="l" type="button" :aria-pressed="lang === l" @click="lang = l">{{ l }}</button></span>
          <button type="button" @click="copy('code', code)">{{ copied === 'code' ? 'Copied' : 'Copy' }}</button>
        </div>
        <pre class="fb-out" data-code>{{ code }}</pre>
      </template>
    </template>
  </div>
</template>

<style scoped>
.fb { margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.fb button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 6px; font-size: 0.9375rem; font-weight: 500; color: var(--ink); }
.fb button:hover { border-color: var(--air-blue); }
.fb button[aria-pressed='true'] { border-color: var(--air-blue); background: var(--air-blue); color: #fff; }
.fb-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.fb-label { display: block; font-size: 0.9375rem; font-weight: 600; }
.fb textarea { display: block; width: 100%; margin-top: 6px; padding: 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font: 0.8125rem/1.6 var(--vp-font-family-mono); white-space: pre; overflow-x: auto; }
.fb textarea.fb-wrap, .fb-out.fb-wrap { white-space: pre-wrap; overflow-wrap: anywhere; }
.fb fieldset { margin: 14px 0 0; padding: 0; border: 0; min-width: 0; }
.fb legend { margin-bottom: 6px; padding: 0; font-size: 0.9375rem; font-weight: 600; }
.fb-opt { position: relative; display: inline-block; margin: 0 6px 6px 0; cursor: pointer; }
.fb-opt input { position: absolute; opacity: 0; }
.fb-opt span { display: inline-flex; align-items: center; min-height: 40px; padding: 0 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; font: 0.8125rem var(--vp-font-family-mono); }
.fb-opt input:checked + span { border-color: var(--air-blue); background: var(--vp-c-brand-soft); }
.fb-opt input:focus-visible + span { outline: 2px solid var(--air-blue); outline-offset: 2px; }
.fb-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 18px; font-size: 0.9375rem; font-weight: 600; }
.fb-langs { display: flex; flex-wrap: wrap; gap: 6px; }
.fb-out { margin: 8px 0 0; padding: 14px 16px; border-radius: 6px; background: var(--slate); color: #e8e4da; font: 0.8125rem/1.6 var(--vp-font-family-mono); overflow-x: auto; }
.fb-error { margin: 16px 0 0; color: var(--air-red); }
.fb-note { margin: 10px 0 0; font-size: 0.9375rem; color: var(--ink-soft); }
@media (max-width: 640px) { .fb { padding: 14px; } }
</style>
