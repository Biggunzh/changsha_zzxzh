<script setup>
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { photo } from '../composables/useImages'

const props = defineProps({
  photos: { type: Array, default: () => [] }, // [{id, caption}]
  index: { type: Number, default: 0 }
})
const emit = defineEmits(['close', 'change'])

const current = computed(() => props.photos[props.index] || null)
const currentUrl = computed(() => current.value ? photo(current.value.id) : '')

function prev() {
  if (props.photos.length) emit('change', (props.index - 1 + props.photos.length) % props.photos.length)
}
function next() {
  if (props.photos.length) emit('change', (props.index + 1) % props.photos.length)
}

function onKey(e) {
  if (e.key === 'Escape') emit('close')
  else if (e.key === 'ArrowLeft') prev()
  else if (e.key === 'ArrowRight') next()
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))

// 阻止背景滚动
watch(() => props.index, () => {}, { immediate: true })

async function download() {
  if (!current.value) return
  try {
    const res = await fetch(currentUrl.value)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${current.value.caption || '长沙攻略'}_${current.value.id}.webp`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  } catch (e) {
    // 降级：直接打开
    window.open(currentUrl.value, '_blank')
  }
}
</script>

<template>
  <Transition name="fade">
    <div v-if="current" class="lightbox" @click.self="emit('close')">
      <button class="x" @click="emit('close')" aria-label="关闭">✕</button>
      <button class="nav nav-prev" @click="prev" v-if="photos.length > 1">‹</button>

      <figure class="stage" @click.self="emit('close')">
        <img :src="currentUrl" :alt="current.caption" />
        <figcaption v-if="current.caption">{{ current.caption }}</figcaption>
      </figure>

      <button class="nav nav-next" @click="next" v-if="photos.length > 1">›</button>

      <div class="toolbar">
        <span class="counter" v-if="photos.length > 1">{{ index + 1 }} / {{ photos.length }}</span>
        <button class="dl" @click="download">⬇ 下载这张</button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(28, 22, 18, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(8px);
}
.stage {
  max-width: 90vw;
  max-height: 82vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.stage img {
  max-width: 90vw;
  max-height: 78vh;
  border-radius: 10px;
  box-shadow: 0 30px 80px -20px rgba(0,0,0,0.7);
  object-fit: contain;
}
figcaption {
  margin-top: 14px;
  color: #f0e6d8;
  font-size: 14px;
  letter-spacing: 1px;
}
.x {
  position: absolute;
  top: 20px; right: 24px;
  width: 40px; height: 40px;
  border-radius: 50%;
  background: rgba(255,255,255,0.12);
  color: #fff;
  font-size: 18px;
  transition: background .2s;
}
.x:hover { background: rgba(255,255,255,0.25); }
.nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 52px; height: 52px;
  border-radius: 50%;
  background: rgba(255,255,255,0.1);
  color: #fff;
  font-size: 30px;
  line-height: 1;
  transition: background .2s, transform .2s;
}
.nav:hover { background: rgba(255,255,255,0.22); }
.nav-prev { left: 24px; }
.nav-next { right: 24px; }
.nav-prev:hover { transform: translateY(-50%) scale(1.1); }
.nav-next:hover { transform: translateY(-50%) scale(1.1); }
.toolbar {
  position: absolute;
  bottom: 24px;
  left: 0; right: 0;
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: center;
}
.counter {
  color: #d8cab4;
  font-size: 13px;
}
.dl {
  padding: 10px 22px;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--rose), var(--rose-deep));
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 8px 20px -6px rgba(176,106,106,0.6);
  transition: transform .2s;
}
.dl:hover { transform: translateY(-2px); }
</style>
