<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { isAddress, LANGUAGES, md5, request, type Language } from './inbox-request'

const typed = ref('signup-test@example.com')
const language = ref<Language>('curl')
const copied = ref('')

const address = computed(() => typed.value.trim())
const valid = computed(() => isAddress(address.value))
const hash = computed(() => (valid.value ? md5(address.value) : ''))
const code = computed(() => (valid.value ? request(address.value, language.value) : ''))
watch(code, () => { copied.value = '' })

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = text
  } catch {
    copied.value = ''
  }
}
</script>

<template>
  <div class="ir">
    <label>Address of the inbox<input v-model="typed" type="email" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
    <div aria-live="polite">
      <template v-if="valid">
        <p class="ir-label">MD5 hash</p>
        <div class="ir-out"><output>{{ hash }}</output><button type="button" @click="copy(hash)">{{ copied === hash ? 'Copied' : 'Copy' }}</button></div>
        <p v-if="address !== address.toLowerCase()">Your address has capital letters. They change the hash, so write it exactly the same way everywhere.</p>
      </template>
      <p v-else>Type a full address, such as signup-test@example.com.</p>
    </div>
    <template v-if="valid">
      <p class="ir-label">Request that reads the inbox</p>
      <div class="ir-chips"><button v-for="(name, id) in LANGUAGES" :key="id" type="button" :aria-pressed="language === id" @click="language = id">{{ name }}</button><button type="button" class="ir-copy" @click="copy(code)">{{ copied === code ? 'Copied' : 'Copy the code' }}</button></div>
      <pre tabindex="0"><code>{{ code }}</code></pre>
      <p class="ir-note">The hash is made in your browser, nothing is sent. Put your key in the variable RAPIDAPI_KEY.</p>
    </template>
  </div>
</template>

<style scoped>
.ir { margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.ir label, .ir-label { font-size: 0.9375rem; font-weight: 600; }
.ir input { display: block; width: 100%; min-height: 44px; margin-top: 6px; padding: 0 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font-size: 1rem; font-weight: 400; }
.ir button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 6px; font-size: 0.9375rem; font-weight: 500; color: var(--ink); }
.ir button:hover, .ir button[aria-pressed='true'] { border-color: var(--air-blue); }
.ir button[aria-pressed='true'] { color: var(--air-blue); }
.ir :focus-visible { outline: 2px solid var(--air-blue); outline-offset: 2px; }
.ir p { margin: 12px 0 0; }
.ir .ir-label { margin-top: 20px; }
.ir .ir-note { font-size: 0.9375rem; }
.ir-out { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-top: 6px; }
.ir output { font: 600 1.0625rem/1.4 var(--vp-font-family-mono); color: var(--air-blue); overflow-wrap: anywhere; }
.ir-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.ir-copy { margin-left: auto; }
.ir pre { margin: 12px 0 0; padding: 14px; overflow-x: auto; border: 1px solid var(--rule); border-radius: 6px; background: #fff; }
.ir pre code { padding: 0; background: none; color: var(--ink); font-size: 0.875rem; line-height: 1.6; }
@media (max-width: 640px) { .ir { padding: 14px; } .ir-copy { margin-left: 0; } .ir output { font-size: 0.875rem; } }
</style>
