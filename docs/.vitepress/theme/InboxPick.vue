<script setup lang="ts">
import { computed, ref } from 'vue'
import { NEEDS } from './inbox-pick'

const id = ref(NEEDS[0].id)
const need = computed(() => NEEDS.find((n) => n.id === id.value)!)
</script>

<template>
  <section class="ip" aria-label="Pick a test inbox">
    <fieldset>
      <legend>What do you need?</legend>
      <label v-for="n in NEEDS" :key="n.id" :class="{ on: n.id === id }"><input v-model="id" type="radio" name="need" :value="n.id" />{{ n.label }}</label>
    </fieldset>
    <div aria-live="polite">
      <ul>
        <li v-for="p in need.picks" :key="p.name"><a :href="p.url" rel="noopener">{{ p.name }}</a><span>{{ p.why }}</span></li>
      </ul>
      <p v-if="need.note">{{ need.note }}</p>
    </div>
  </section>
</template>

<style scoped>
.ip { margin: 24px 0; padding: 20px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet); }
.ip fieldset { margin: 0; padding: 0; border: 0; }
.ip legend { margin-bottom: 10px; padding: 0; font-weight: 600; }
.ip label { position: relative; display: inline-block; margin: 0 8px 8px 0; padding: 8px 12px; border: 1px solid var(--vp-c-border); border-radius: 6px; background: #fff; color: var(--ink); font-size: 0.9375rem; cursor: pointer; }
.ip label:hover { border-color: var(--air-blue); }
.ip label.on { border-color: var(--air-blue); box-shadow: inset 0 0 0 1px var(--air-blue); font-weight: 600; }
.ip label:focus-within { outline: 2px solid var(--air-blue); outline-offset: 2px; }
.ip input { position: absolute; opacity: 0; }
.ip ul { margin: 12px 0 0; padding: 0; list-style: none; }
.ip li { margin: 0; padding: 12px 0; border-top: 1px solid var(--rule); }
.ip li a { font-weight: 600; }
.ip li span { display: block; }
.ip p { margin: 8px 0 0; }
</style>
