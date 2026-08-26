<script setup>
import { ref, onMounted } from 'vue'
import LetterIntro from './components/LetterIntro.vue'
import GuidePage from './components/GuidePage.vue'

// view: 'letter' | 'guide'
const view = ref('letter')

// 用 sessionStorage 记住是否已原谅，刷新不重弹（公网体验）
const STORAGE_KEY = 'qianxi_forgiven'
onMounted(() => {
  try {
    if (sessionStorage.getItem(STORAGE_KEY) === '1') {
      view.value = 'guide'
    }
  } catch (e) { /* ignore */ }
})

function onForgive() {
  try { sessionStorage.setItem(STORAGE_KEY, '1') } catch (e) {}
  view.value = 'guide'
}
</script>

<template>
  <Transition name="fade">
    <LetterIntro v-if="view === 'letter'" @forgive="onForgive" />
    <GuidePage v-else />
  </Transition>
</template>
