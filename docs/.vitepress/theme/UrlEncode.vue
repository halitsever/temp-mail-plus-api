<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { decodeValue, encodeValue } from './url-encode'

const mode = ref<'encode' | 'decode'>('encode')
const plain = ref('salt & pepper, 50% off')
const coded = ref('salt%20%26%20pepper')
const copied = ref(false)
const encoded = computed(() => encodeValue(plain.value))
const decoded = computed(() => decodeValue(coded.value))
const result = computed(() => (mode.value === 'encode' ? encoded.value?.component : decoded.value?.value) ?? '')
watch(result, () => { copied.value = false })

async function copy() {
  try {
    await navigator.clipboard.writeText(result.value)
    copied.value = true
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="ue">
    <label>What do you want to do?
      <select v-model="mode">
        <option value="encode">Encode a value</option>
        <option value="decode">Decode a value</option>
      </select>
    </label>
    <label v-if="mode === 'encode'">Value<input v-model="plain" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
    <label v-else>Encoded value<input v-model="coded" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>

    <div v-if="mode === 'encode' && encoded" aria-live="polite">
      <p class="ue-name">encodeURIComponent</p>
      <p class="ue-code ue-main">{{ encoded.component }}</p>
      <button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
      <p class="ue-name">encodeURI, for a whole address</p>
      <p class="ue-code">{{ encoded.uri }}</p>
      <p class="ue-name">URLSearchParams</p>
      <p class="ue-code">{{ encoded.params }}</p>
      <p v-if="encoded.raw !== plain" class="ue-say">Put into <code>?q=</code> without encoding, the server reads <code>{{ encoded.raw || '(nothing)' }}</code>.</p>
      <p v-else class="ue-say">This value survives in <code>?q=</code> even without encoding.</p>
      <p v-if="encoded.twice" class="ue-say">It already contains a code such as %20. If it was encoded before, encoding it again turns each % into %25.</p>
    </div>
    <div v-else-if="mode === 'decode' && decoded" aria-live="polite">
      <p class="ue-name">decodeURIComponent</p>
      <p class="ue-code ue-main">{{ decoded.value }}</p>
      <button type="button" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
      <p v-if="decoded.form !== decoded.value" class="ue-say">decodeURIComponent keeps the +. If this came from a form or a query string, + means a space: <code>{{ decoded.form }}</code></p>
      <p v-if="decoded.again" class="ue-say">The result still contains a code such as %20, so the value was probably encoded twice.</p>
    </div>
    <p v-else class="ue-say" aria-live="polite">{{ mode === 'decode' ? 'JavaScript throws "URIError: URI malformed" here. Look for a % that is not followed by two hex digits, or a code that was cut in half.' : 'JavaScript throws a URIError here. The text contains half of an emoji.' }}</p>
  </div>
</template>

<style scoped>
.ue { display: grid; gap: 14px; margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.ue label { min-width: 0; font-size: 0.9375rem; font-weight: 600; }
.ue input, .ue select { display: block; width: 100%; min-height: 44px; margin-top: 6px; padding: 0 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font-size: 1rem; font-weight: 400; }
.ue select { appearance: auto; }
.ue > div { min-width: 0; }
.ue p { margin: 0; }
.ue .ue-name { margin-top: 16px; font-size: 0.875rem; }
.ue > div > .ue-name:first-child { margin-top: 4px; }
.ue .ue-code { margin-top: 2px; font: 500 1rem/1.5 var(--vp-font-family-mono); overflow-wrap: anywhere; white-space: pre-wrap; }
.ue .ue-main { font-size: 1.125rem; font-weight: 600; color: var(--air-blue); }
.ue .ue-say { margin-top: 16px; font-size: 0.9375rem; line-height: 1.6; }
.ue .ue-say code { overflow-wrap: anywhere; white-space: pre-wrap; }
.ue button { min-height: 40px; margin-top: 10px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 6px; font-size: 0.9375rem; font-weight: 500; color: var(--ink); }
.ue button:hover { border-color: var(--air-blue); }
.ue :focus-visible { outline: 2px solid var(--air-blue); outline-offset: 2px; }
@media (max-width: 640px) { .ue { padding: 14px; } }
</style>
