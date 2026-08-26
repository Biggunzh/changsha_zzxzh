<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import guideData from '../data/guide.json'
import Sidebar from './Sidebar.vue'
import Lightbox from './Lightbox.vue'
import { thumb } from '../composables/useImages'
import { openView, openNavigate, openRoute } from '../composables/useMap'

// 扁平化所有 place，便于"到下一站"
const flatPlaces = computed(() => {
  const arr = []
  for (const day of guideData.days) {
    for (const sec of day.sections) {
      for (const p of sec.places) arr.push(p)
    }
  }
  return arr
})
function nextPlaceOf(p) {
  const arr = flatPlaces.value
  const i = arr.findIndex(x => x.id === p.id)
  return i >= 0 && i < arr.length - 1 ? arr[i + 1] : null
}

// 当前激活的 section
const activeId = ref('')

// 滚动监听
let observer = null
function setupObserver() {
  const secs = document.querySelectorAll('[data-sec]')
  if (!secs.length) return
  observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
    if (visible[0]) {
      activeId.value = visible[0].target.dataset.sec
    }
  }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 })
  secs.forEach(s => observer.observe(s))
}
onMounted(() => nextTick(setupObserver))
onUnmounted(() => observer && observer.disconnect())

function scrollToSec(id) {
  const el = document.querySelector(`[data-sec="${id}"]`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    activeId.value = id
  }
}

// Lightbox
const lbPhotos = ref([])
const lbIndex = ref(0)
const lbOpen = ref(false)

function openLightbox(place, photoIdx = 0) {
  lbPhotos.value = place.photos.map(id => ({ id, caption: place.name }))
  lbIndex.value = photoIdx
  lbOpen.value = true
}
function closeLb() { lbOpen.value = false }

// 信件重看
function backToLetter() {
  try { sessionStorage.removeItem('qianxi_forgiven') } catch (e) {}
  location.reload()
}

const headerTitle = guideData.title
const headerSub = guideData.subtitle
</script>

<template>
  <div class="guide">
    <!-- 顶部 -->
    <header class="hd">
      <div class="hd-inner">
        <div class="hd-text">
          <p class="hd-kicker">A LETTER · FOR 茜茜</p>
          <h1 class="hd-title">{{ headerTitle }}</h1>
          <p class="hd-sub">{{ headerSub }}</p>
        </div>
        <button class="replay" @click="backToLetter">💌 重看那封信</button>
      </div>
    </header>

    <!-- 主体 -->
    <div class="wrap">
      <Sidebar :days="guideData.days" :active-id="activeId" @select="scrollToSec" />

      <main class="content">
        <section
          v-for="day in guideData.days"
          :key="day.id"
          class="day-block"
        >
          <div class="day-head">
            <span class="day-emo">{{ day.emoji }}</span>
            <h2 class="day-h2">{{ day.title }}</h2>
          </div>

          <article
            v-for="sec in day.sections"
            :key="sec.id"
            :data-sec="sec.id"
            class="sec-block"
          >
            <div class="sec-tag">
              <span class="dot" />
              <span class="slot-text">{{ sec.slot }}</span>
            </div>

            <div class="places">
              <div v-for="p in sec.places" :key="p.id" class="place-card">
                <div class="pc-head">
                  <h3 class="pc-title">{{ p.name }}</h3>
                  <span v-if="p.time" class="pc-time">⏰ {{ p.time }}</span>
                </div>

                <p v-if="p.summary" class="pc-summary">{{ p.summary }}</p>

                <div v-if="p.tags && p.tags.length" class="tags">
                  <span v-for="t in p.tags" :key="t" class="tag">{{ t }}</span>
                </div>

                <p v-if="p.desc" class="pc-desc">{{ p.desc }}</p>

                <!-- LLM 推荐理由 -->
                <div v-if="p.recommend" class="reco">
                  <p class="reco-label">💡 茜茜专属推荐理由</p>
                  <p class="reco-text">{{ p.recommend }}</p>
                </div>

                <!-- tips -->
                <ul v-if="p.tips && p.tips.length" class="tips">
                  <li v-for="tip in p.tips" :key="tip">✓ {{ tip }}</li>
                </ul>

                <!-- 图片网格 -->
                <div v-if="p.photos && p.photos.length" class="gallery">
                  <button
                    v-for="(pid, i) in p.photos"
                    :key="pid"
                    class="thumb"
                    @click="openLightbox(p, i)"
                  >
                    <img :src="thumb(pid)" :alt="p.name" loading="lazy" decoding="async" />
                    <span class="zoom">🔍</span>
                  </button>
                </div>

                <!-- 地图按钮组 -->
                <div class="map-actions">
                  <button class="mbtn" @click="openView(p)">📍 查看位置</button>
                  <button class="mbtn" @click="openNavigate(p)">🧭 导航前往</button>
                  <button
                    v-if="nextPlaceOf(p)"
                    class="mbtn mbtn-next"
                    @click="openRoute(p, nextPlaceOf(p))"
                  >➜ 到下一站：{{ nextPlaceOf(p).name.split('·')[0].split('（')[0] }}</button>
                </div>
              </div>
            </div>
          </article>
        </section>

        <footer class="foot">
          <p>♡ 这一次的旅行就到底结束啦 · 永远期待下一次 ♡</p>
          <p class="foot-sm">点任意图片可放大查看与下载 · 点地图按钮可跳转高德地图</p>
        </footer>
      </main>
    </div>

    <Lightbox
      v-if="lbOpen"
      :photos="lbPhotos"
      :index="lbIndex"
      @close="closeLb"
      @change="i => lbIndex = i"
    />
  </div>
</template>

<style scoped>
.guide { min-height: 100vh; }

/* 顶部 */
.hd {
  position: relative;
  background: linear-gradient(180deg, #fff6ee 0%, var(--cream) 100%);
  border-bottom: 1px solid var(--line);
  overflow: hidden;
}
.hd::before {
  content: '';
  position: absolute;
  top: -40%; right: -10%;
  width: 360px; height: 360px;
  background: radial-gradient(circle, var(--blush) 0%, transparent 70%);
  opacity: 0.5;
  pointer-events: none;
}
.hd-inner {
  max-width: var(--maxw);
  margin: 0 auto;
  padding: 56px 24px 40px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  position: relative;
}
.hd-kicker {
  font-size: 12px;
  letter-spacing: 4px;
  color: var(--rose-deep);
  margin-bottom: 10px;
}
.hd-title {
  font-family: var(--serif);
  font-weight: 600;
  font-size: clamp(28px, 4vw, 42px);
  line-height: 1.2;
  color: var(--ink);
}
.hd-sub {
  margin-top: 10px;
  color: var(--ink-soft);
  font-size: 14.5px;
  letter-spacing: 1px;
}
.replay {
  flex-shrink: 0;
  padding: 10px 18px;
  border-radius: 999px;
  background: var(--paper);
  border: 1px solid var(--line);
  color: var(--ink-soft);
  font-size: 13px;
  transition: all .2s;
}
.replay:hover { border-color: var(--rose); color: var(--rose-deep); transform: translateY(-2px); }

/* 布局 */
.wrap {
  max-width: var(--maxw);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 36px;
  padding: 0 24px;
}
@media (max-width: 880px) {
  .wrap { grid-template-columns: 1fr; padding: 0 16px; }
  .hd-inner { padding: 36px 16px 28px; flex-direction: column; align-items: flex-start; }
}

.content { padding: 24px 0 60px; min-width: 0; }

/* 天 */
.day-block { margin-bottom: 36px; }
.day-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
}
.day-emo { font-size: 24px; }
.day-h2 {
  font-family: var(--serif);
  font-size: 22px;
  font-weight: 600;
  color: var(--ink);
}

/* 时段 */
.sec-block { margin-bottom: 28px; scroll-margin-top: 80px; }
.sec-tag {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}
.dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: var(--rose);
}
.slot-text {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 2px;
  color: var(--rose-deep);
  text-transform: uppercase;
}

.places { display: grid; gap: 20px; }

/* 地点卡片 */
.place-card {
  background: var(--paper);
  border-radius: var(--radius);
  padding: 24px 24px 20px;
  box-shadow: var(--shadow-soft);
  border: 1px solid rgba(232, 221, 207, 0.6);
  transition: box-shadow .3s, transform .3s;
  animation: rise .6s ease both;
}
.place-card:hover { box-shadow: var(--shadow); transform: translateY(-2px); }
.pc-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.pc-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.4;
}
.pc-time {
  font-size: 12.5px;
  color: var(--rose-deep);
  background: var(--cream-deep);
  padding: 3px 10px;
  border-radius: 999px;
  white-space: nowrap;
}
.pc-summary {
  font-size: 14px;
  color: var(--rose-deep);
  font-weight: 600;
  margin-bottom: 10px;
}
.tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.tag {
  font-size: 11.5px;
  color: var(--ink-soft);
  background: var(--cream);
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid var(--line);
}
.pc-desc {
  font-size: 14px;
  color: var(--ink-soft);
  line-height: 1.85;
  margin-bottom: 14px;
}

.reco {
  background: linear-gradient(135deg, #fdf2ee 0%, #fbeae6 100%);
  border-left: 3px solid var(--rose);
  border-radius: 10px;
  padding: 12px 14px;
  margin-bottom: 14px;
}
.reco-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--rose-deep);
  margin-bottom: 6px;
}
.reco-text {
  font-size: 13.5px;
  color: var(--ink);
  line-height: 1.8;
}

.tips {
  list-style: none;
  display: grid;
  gap: 4px;
  margin-bottom: 14px;
}
.tips li {
  font-size: 12.5px;
  color: var(--ink-soft);
}

/* 图片网格 */
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 8px;
  margin-bottom: 14px;
}
.thumb {
  position: relative;
  aspect-ratio: 1;
  border-radius: 10px;
  overflow: hidden;
  padding: 0;
  background: var(--cream-deep);
  cursor: zoom-in;
}
.thumb img {
  width: 100%; height: 100%;
  object-fit: cover;
  transition: transform .4s ease;
}
.thumb:hover img { transform: scale(1.08); }
.zoom {
  position: absolute;
  bottom: 6px; right: 6px;
  width: 24px; height: 24px;
  background: rgba(255,255,255,0.85);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px;
  opacity: 0;
  transition: opacity .2s;
}
.thumb:hover .zoom { opacity: 1; }

/* 地图按钮 */
.map-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px dashed var(--line);
}
.mbtn {
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 12.5px;
  background: var(--cream);
  color: var(--ink-soft);
  border: 1px solid var(--line);
  transition: all .2s;
}
.mbtn:hover {
  background: var(--rose);
  color: #fff;
  border-color: var(--rose);
  transform: translateY(-2px);
}
.mbtn-next { background: var(--paper); color: var(--rose-deep); border-color: var(--blush); }
.mbtn-next:hover { background: var(--rose-deep); color: #fff; border-color: var(--rose-deep); }

.foot {
  text-align: center;
  padding: 40px 0 20px;
  color: var(--ink-faint);
}
.foot-sm { font-size: 12px; margin-top: 6px; }
</style>
