<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { readAddress, withTag } from './gmail-alias'

const address = ref('jane.doe@gmail.com')
const word = ref('shop')
const copied = ref('')

const found = computed(() => readAddress(address.value))
const alias = computed(() => (found.value ? withTag(address.value, word.value) : ''))
const tooLong = computed(() => alias.value.split('@')[0].length > 64)
watch(alias, () => { copied.value = '' })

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
  <div class="ga">
    <div class="ga-fields">
      <label>Your Gmail address<input v-model="address" type="email" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
      <label>What is it for?<input v-model="word" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
    </div>
    <div class="ga-chips"><button v-for="w in ['news', 'shop', 'travel', 'test1']" :key="w" type="button" :aria-pressed="word === w" @click="word = w">{{ w }}</button></div>
    <div aria-live="polite">
      <template v-if="found">
        <p class="ga-label">Your alias, ready to use</p>
        <div class="ga-out"><output>{{ alias }}</output><button type="button" @click="copy(alias)">{{ copied === alias ? 'Copied' : 'Copy' }}</button></div>
        <dl>
          <div><dt>Mail arrives at</dt><dd>{{ found.inbox }}</dd></div>
          <div><dt>Find it in Gmail</dt><dd><code>to:{{ alias }}</code> <button type="button" @click="copy(`to:${alias}`)">{{ copied === `to:${alias}` ? 'Copied' : 'Copy' }}</button></dd></div>
        </dl>
        <p v-if="found.tag">The address you typed is already an alias. The part after the plus is "{{ found.tag }}".</p>
        <p v-if="found.dots">The dots make no difference. With or without them it is the same inbox.</p>
        <p v-if="!found.gmail">This is not a gmail.com address. In a Google account from work or school the plus works, but dots count. With another provider, ask them first.</p>
        <p v-if="tooLong">The part before the @ is longer than 64 characters. Choose a shorter word.</p>
      </template>
      <p v-else>Type a full address, such as jane@gmail.com.</p>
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
</style>
