<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { check } from './auth-check'

const part = (value: object) => btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const input = ref('')
const samples = ref<[string, string][]>([])

/** Built in the browser, so the expired example is always two hours old. */
onMounted(() => {
  const token = `${part({ alg: 'HS256', typ: 'JWT' })}.${part({ sub: 'anna', iss: 'https://login.example.com', aud: 'orders', exp: Math.floor(Date.now() / 1000) - 7200 })}.c2lnbmF0dXJl`
  samples.value = [
    ['Expired token', `curl https://api.example.com/orders \\\n  -H "Authorization: Bearer ${token}"`],
    ['Single quotes', `curl https://api.example.com/orders \\\n  -H 'Authorization: Bearer $TOKEN'`],
    ['Password from echo', 'Authorization: Basic YW5uOnNlY3JldAo='],
    ['Answer of a server', '< HTTP/1.1 401 Unauthorized\n< WWW-Authenticate: Bearer realm="api", error="invalid_token", error_description="The access token expired"'],
  ]
})

const notes = computed(() => check(input.value))
const order = { bad: 0, warn: 1, ok: 2 }
const sorted = computed(() => [...notes.value].sort((a, b) => order[a.tone] - order[b.tone]))
const tones = { bad: 'Fix', warn: 'Check', ok: 'Good' }
</script>

<template>
  <div class="ac">
    <label class="ac-label" for="ac-in">Your curl command, Authorization header or the answer of the server</label>
    <textarea id="ac-in" v-model="input" rows="5" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Authorization: Bearer ..." />
    <div class="ac-samples"><span>Examples:</span><button v-for="[name, text] in samples" :key="name" type="button" @click="input = text">{{ name }}</button></div>
    <ul v-if="sorted.length" aria-live="polite">
      <li v-for="n in sorted" :key="n.title" :class="n.tone"><strong>{{ tones[n.tone] }}</strong><div><b>{{ n.title }}</b><p>{{ n.text }}</p></div></li>
    </ul>
    <p v-else-if="input.trim()" class="ac-none" role="status">There is no request, header or token in this text.</p>
  </div>
</template>

<style scoped>
.ac { margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.ac-label { display: block; font-size: 0.9375rem; font-weight: 600; }
.ac textarea { display: block; width: 100%; margin-top: 6px; padding: 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font: 0.8125rem/1.6 var(--vp-font-family-mono); overflow-wrap: anywhere; resize: vertical; }
.ac-samples { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; font-size: 0.9375rem; }
.ac button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 6px; font-size: 0.9375rem; font-weight: 500; color: var(--ink); }
.ac button:hover { border-color: var(--air-blue); }
.ac :focus-visible { outline: 2px solid var(--air-blue); outline-offset: 2px; }
.ac ul { margin: 18px 0 0; padding: 0; list-style: none; }
.ac li { display: grid; grid-template-columns: 56px 1fr; gap: 12px; margin: 0; padding: 12px 0; border-top: 1px solid var(--rule); font-size: 0.9375rem; line-height: 1.55; overflow-wrap: anywhere; }
.ac li b { font-weight: 600; }
.ac li p { margin: 2px 0 0; line-height: 1.55; }
.bad strong { color: var(--air-red); }
.ok strong { color: var(--air-blue); }
.ac-none { margin: 16px 0 0; }
@media (max-width: 640px) { .ac { padding: 14px; } }
</style>
