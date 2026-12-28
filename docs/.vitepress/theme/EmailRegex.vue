<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BROWSER, DOT, PROBES, SHORT, parsePattern, verdict } from './email-regex'

const presets: [string, string][] = [['Browser rule plus a dot', DOT], ['Browser rule', BROWSER], ['Short', SHORT]]
const pattern = ref(DOT)
const list = ref(`anna@example.com
dev+signup@mailto.plus
o'neil@example.co.uk
anna@localhost
anna..k@example.com
anna@example
anna k@example.com
anna@-example.com`)
const matches = ref<boolean[]>([])
const state = ref<'busy' | 'ok' | 'slow'>('busy')
const parsed = computed(() => parsePattern(pattern.value))
const addresses = computed(() => list.value.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 200))
const rows = computed(() => addresses.value.map((address, i) => ({ address, ...verdict(address, matches.value[i] ?? false) })))

/** A bad pattern can block for minutes, so it runs in a worker that can be stopped. */
const code = 'onmessage = (e) => { const r = new RegExp(e.data.source, e.data.flags); postMessage(e.data.list.map((x) => r.test(x))) }'
let url = ''
let running: { worker: Worker; timer: ReturnType<typeof setTimeout> }[] = []
let ask: ReturnType<typeof setTimeout> | undefined

function stop() {
  for (const { worker, timer } of running) { worker.terminate(); clearTimeout(timer) }
  running = []
}
function test(texts: string[], done: (result: boolean[] | null) => void) {
  const worker = new Worker(url)
  const job = { worker, timer: setTimeout(() => { worker.terminate(); done(null) }, 1500) }
  running.push(job)
  worker.onmessage = (e) => { clearTimeout(job.timer); worker.terminate(); done(e.data) }
  worker.postMessage({ ...parsed.value, list: texts })
}
function run() {
  stop()
  if (!parsed.value) return
  state.value = 'busy'
  let slow = false
  test(addresses.value, (result) => { matches.value = result ?? []; if (!result) { slow = true; state.value = 'slow' } })
  test(PROBES, (result) => { if (!slow) state.value = result ? 'ok' : 'slow' })
}
watch([pattern, list], () => { clearTimeout(ask); ask = setTimeout(run, 150) })
onMounted(() => { url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); run() })
onBeforeUnmount(() => { clearTimeout(ask); stop(); URL.revokeObjectURL(url) })
</script>

<template>
  <div class="ga er">
    <label for="er-pattern">The pattern</label>
    <textarea id="er-pattern" v-model="pattern" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" />
    <div class="ga-chips"><button v-for="[name, value] in presets" :key="name" type="button" :aria-pressed="pattern === value" @click="pattern = value">{{ name }}</button></div>
    <label class="er-second" for="er-list">Addresses, one on each line</label>
    <textarea id="er-list" v-model="list" rows="8" spellcheck="false" autocapitalize="off" autocomplete="off" />
    <p v-if="!parsed" role="status" class="er-bad">This is not a valid pattern in JavaScript.</p>
    <div v-else aria-live="polite">
      <p v-if="state === 'slow'" class="er-bad">This pattern is dangerously slow. One long input kept it busy for over a second, so a visitor could freeze your page or server with it.</p>
      <p v-else-if="state === 'ok'">Fast enough: long broken inputs don't slow it down.</p>
      <ul v-if="matches.length === rows.length">
        <li v-for="(row, i) in rows" :key="i" :class="{ 'er-look': !row.good }"><code>{{ row.address }}</code><span>{{ row.note }}</span></li>
      </ul>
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
.er textarea { display: block; width: 100%; margin-top: 6px; padding: 10px 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font: 0.875rem/1.6 var(--vp-font-family-mono); resize: vertical; }
.er .er-second { display: block; margin-top: 20px; }
.er ul { margin: 12px 0 0; padding: 0; list-style: none; }
.er li { display: grid; grid-template-columns: 1fr 1.3fr; gap: 4px 14px; margin: 0; padding: 9px 0; border-top: 1px solid var(--rule); font-size: 0.9375rem; }
.er li code { padding: 0; background: none; overflow-wrap: anywhere; }
.er .er-look span, .er .er-bad { color: #a4400b; font-weight: 600; }
@media (max-width: 640px) { .er li { grid-template-columns: 1fr; } }
</style>
