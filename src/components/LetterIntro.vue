<script setup>
import { ref, computed } from 'vue'
import coverUrl from '../assets/cover.jpg'

const emit = defineEmits(['forgive'])

const stage = ref('letter') // 'letter' | 'chase'

// 追逐阶段：逃跑小卡片的随机位置与文案
const chaseMsgs = [
  '你必须原谅可爱的宝宝，强制爱，不然我很伤心 🥺',
  '再不原谅我，宝宝就要哭哭啦 😢',
  '你忍心让宝宝一直满屏跑吗 🐾',
  '求求茜茜原谅我嘛 🥹',
  '再跑宝宝就没力气啦，抱抱 💔',
  '宝宝真的知道错啦，点原谅好不好 🽷'
]
const chaseIndex = ref(0)
const cardPos = ref({ x: 50, y: 45 })
const runCount = ref(0)

const currentMsg = computed(() => chaseMsgs[chaseIndex.value % chaseMsgs.length])

function randomPos() {
  // 避开边缘，留出卡片空间（卡片宽约 240px）
  const x = 6 + Math.random() * 70   // 6% - 76%
  const y = 12 + Math.random() * 68  // 12% - 80%
  cardPos.value = { x, y }
}

function sayNo() {
  stage.value = 'chase'
  runCount.value = 0
  randomPos()
}

function pokeCard() {
  runCount.value++
  chaseIndex.value++
  randomPos()
}

function forgive() {
  emit('forgive')
}
</script>

<template>
  <div class="letter-stage" :style="{ '--cover': `url(${coverUrl})` }">
    <!-- 背景照片 + 柔光遮罩 -->
    <div class="bg-photo" />
    <div class="bg-veil" />
    <!-- 飘落小心心 -->
    <div class="hearts">
      <span v-for="i in 12" :key="i" :style="{ '--d': i, '--l': (i*8)%100 }">♡</span>
    </div>

    <!-- 阶段一：信件 -->
    <Transition name="envelope">
      <div v-if="stage === 'letter'" class="envelope">
        <div class="flap" />
        <div class="letter">
          <p class="to">To. 茜茜 ♡</p>
          <h1 class="title">请收下这份<br />长沙旅行攻略</h1>
          <div class="divider"><span>✦</span></div>
          <p class="body">
            美貌与可爱并存的老婆大人：<br />
            这是一份为你精心准备的长沙两日 vlog 攻略。<br />
            橘子洲的江风、太平街的烟火、岳麓山的绿意，<br />
            还有那些韩系小店的橱窗——<br />
            都想一一讲给你听。
          </p>
          <p class="ps">在出发之前，请先原谅我这个可爱的宝宝 🥺</p>
          <p class="sign">— 永远爱你的张昊 敬上</p>

          <div class="btns">
            <button class="btn btn-yes" @click="forgive">我原谅 💗</button>
            <button class="btn btn-no" @click="sayNo">我不原谅</button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 阶段二：追逐 -->
    <Transition name="fade">
      <div v-if="stage === 'chase'" class="chase">
        <!-- 逃跑的小卡片 -->
        <div
          class="run-card"
          :style="{ left: cardPos.x + 'vw', top: cardPos.y + 'vh' }"
          @click="pokeCard"
        >
          <span class="run-text">{{ currentMsg }}</span>
          <span class="run-hint">（点我我就跑 · 但底下那个按钮才能真的原谅我）</span>
        </div>

        <!-- 始终存在的原谅按钮 -->
        <div class="final">
          <p class="final-tip">宝宝已经跑累了，茜茜愿意原谅吗？</p>
          <button class="btn btn-yes big" @click="forgive">我愿意原谅你 💗</button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.letter-stage {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #2a2520;
}

.bg-photo {
  position: absolute;
  inset: 0;
  background-image: var(--cover);
  background-size: cover;
  background-position: center;
  filter: saturate(0.95);
  transform: scale(1.05);
  animation: kenburns 18s ease-in-out infinite alternate;
}
@keyframes kenburns {
  from { transform: scale(1.05) translate(0,0); }
  to   { transform: scale(1.12) translate(-2%, -2%); }
}

.bg-veil {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at center, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 100%);
  backdrop-filter: blur(2px);
}

/* 飘落心形 */
.hearts { position: absolute; inset: 0; pointer-events: none; }
.hearts span {
  position: absolute;
  left: calc(var(--l) * 1%);
  top: -5%;
  color: rgba(255, 200, 200, 0.7);
  font-size: 14px;
  animation: fall linear infinite;
  animation-duration: calc(6s + var(--d) * 0.6s);
  animation-delay: calc(var(--d) * -0.8s);
}
@keyframes fall {
  0% { transform: translateY(0) rotate(0); opacity: 0; }
  10% { opacity: 1; }
  100% { transform: translateY(110vh) rotate(220deg); opacity: 0; }
}

/* ===== 信封 ===== */
.envelope {
  position: relative;
  z-index: 3;
  width: min(92vw, 460px);
  margin: 0 auto;
  padding-top: 8vh;
}
.flap {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 90px;
  background: linear-gradient(180deg, #f7efe2 0%, #efe3d0 100%);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  box-shadow: 0 6px 14px -8px rgba(0,0,0,0.3);
  border-radius: 18px 18px 0 0;
}
.letter {
  position: relative;
  margin-top: 45px;
  background: var(--paper);
  border-radius: 4px 4px 18px 18px;
  padding: 36px 30px 30px;
  box-shadow: 0 30px 70px -20px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.4);
  animation: rise 0.9s cubic-bezier(.2,.8,.2,1) both;
}
.letter::before {
  content: '';
  position: absolute;
  inset: 8px;
  border: 1px dashed var(--line);
  border-radius: 14px;
  pointer-events: none;
}
.to {
  font-size: 14px;
  letter-spacing: 2px;
  color: var(--rose-deep);
  margin-bottom: 10px;
}
.title {
  font-family: var(--serif);
  font-weight: 600;
  font-size: 26px;
  line-height: 1.35;
  color: var(--ink);
}
.divider {
  text-align: center;
  color: var(--gold);
  margin: 16px 0;
  font-size: 14px;
}
.divider span { display: inline-block; animation: floaty 3s ease-in-out infinite; }
.body {
  font-size: 14.5px;
  line-height: 1.95;
  color: var(--ink-soft);
}
.ps {
  margin-top: 14px;
  font-size: 14px;
  color: var(--rose-deep);
  font-weight: 600;
}
.sign {
  margin-top: 18px;
  text-align: right;
  font-size: 13px;
  color: var(--ink-faint);
  font-style: italic;
}

/* 按钮 */
.btns {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}
.btn {
  flex: 1;
  padding: 13px 18px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 600;
  transition: transform .2s ease, box-shadow .2s ease, background .2s ease;
}
.btn-yes {
  background: linear-gradient(135deg, var(--rose) 0%, var(--rose-deep) 100%);
  color: #fff;
  box-shadow: 0 8px 20px -6px rgba(176,106,106,0.6);
}
.btn-yes:hover { transform: translateY(-2px) scale(1.03); box-shadow: 0 12px 26px -6px rgba(176,106,106,0.7); }
.btn-no {
  background: transparent;
  color: var(--ink-soft);
  border: 1.5px solid var(--line);
}
.btn-no:hover { border-color: var(--rose); color: var(--rose-deep); transform: translateY(-2px); }
.btn-no:active { animation: shake 0.4s; }
@keyframes shake {
  0%,100% { transform: translateX(0); }
  25% { transform: translateX(-6px) rotate(-2deg); }
  75% { transform: translateX(6px) rotate(2deg); }
}

/* ===== 追逐阶段 ===== */
.chase { position: absolute; inset: 0; z-index: 3; }
.run-card {
  position: absolute;
  transform: translate(-50%, -50%);
  max-width: 260px;
  background: rgba(255, 253, 249, 0.96);
  border-radius: 16px;
  padding: 16px 18px;
  box-shadow: 0 16px 40px -10px rgba(0,0,0,0.45);
  cursor: pointer;
  transition: left 0.45s cubic-bezier(.2,.8,.2,1), top 0.45s cubic-bezier(.2,.8,.2,1);
  animation: pop 0.3s ease;
  border: 1.5px solid var(--blush);
}
@keyframes pop {
  0% { transform: translate(-50%,-50%) scale(0.7); }
  100% { transform: translate(-50%,-50%) scale(1); }
}
.run-text {
  display: block;
  font-size: 14px;
  color: var(--ink);
  font-weight: 600;
  line-height: 1.5;
}
.run-hint {
  display: block;
  margin-top: 8px;
  font-size: 11px;
  color: var(--ink-faint);
}

.final {
  position: absolute;
  bottom: 8vh;
  left: 0; right: 0;
  text-align: center;
}
.final-tip {
  color: #fff;
  font-size: 15px;
  margin-bottom: 14px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.6);
  animation: floaty 3s ease-in-out infinite;
}
.btn-yes.big {
  flex: none;
  display: inline-block;
  padding: 16px 40px;
  font-size: 17px;
  animation: heartbeat 1.8s ease-in-out infinite;
}

/* 过渡 */
.envelope-enter-active { transition: all .6s ease; }
.envelope-leave-active { transition: all .5s ease; }
.envelope-enter-from { opacity: 0; transform: translateY(40px) scale(0.9); }
.envelope-leave-to { opacity: 0; transform: translateY(-30px) scale(0.95); }
</style>
