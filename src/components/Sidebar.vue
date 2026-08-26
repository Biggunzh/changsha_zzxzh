<script setup>
defineProps({
  days: { type: Array, default: () => [] },
  activeId: { type: String, default: '' }
})
const emit = defineEmits(['select'])

function onSelect(id) {
  emit('select', id)
}
</script>

<template>
  <nav class="sidebar">
    <div class="side-inner">
      <p class="side-title">行程目录</p>
      <ul class="days">
        <li v-for="day in days" :key="day.id" class="day">
          <p class="day-label">
            <span class="emo">{{ day.emoji }}</span>
            <span>{{ day.label }}</span>
            <span class="day-title">{{ day.title.replace(/^[^·]*·\s*/, '') }}</span>
          </p>
          <ul class="secs">
            <li
              v-for="sec in day.sections"
              :key="sec.id"
              :class="['sec', { active: activeId === sec.id }]"
              @click="onSelect(sec.id)"
            >
              <span class="slot">{{ sec.slot }}</span>
              <span class="names">
                <span v-for="p in sec.places" :key="p.id" class="nm">{{ p.name.split('·')[0].split('（')[0] }}</span>
              </span>
            </li>
          </ul>
        </li>
      </ul>
      <p class="side-foot">♡ 为茜茜专属定制 ♡</p>
    </div>
  </nav>
</template>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  align-self: start;
  height: 100vh;
  overflow-y: auto;
  padding: 28px 8px 28px 0;
}
.side-inner { padding-left: 20px; }
.side-title {
  font-family: var(--serif);
  font-size: 13px;
  letter-spacing: 3px;
  color: var(--ink-faint);
  margin-bottom: 16px;
  text-transform: uppercase;
}
.days { list-style: none; }
.day { margin-bottom: 22px; }
.day-label {
  display: flex;
  align-items: baseline;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--line);
}
.emo { font-size: 15px; }
.day-title { font-size: 11px; color: var(--ink-faint); font-weight: 400; }

.secs { list-style: none; }
.sec {
  padding: 8px 12px;
  border-radius: 10px;
  cursor: pointer;
  margin-bottom: 3px;
  transition: background .2s, transform .2s;
  border-left: 2px solid transparent;
}
.sec:hover { background: var(--cream-deep); transform: translateX(2px); }
.sec.active {
  background: linear-gradient(90deg, var(--blush) 0%, transparent 100%);
  border-left-color: var(--rose);
}
.slot {
  display: block;
  font-size: 12px;
  color: var(--rose-deep);
  font-weight: 600;
}
.names { display: block; margin-top: 2px; }
.nm {
  display: inline-block;
  font-size: 11.5px;
  color: var(--ink-soft);
  margin-right: 6px;
}
.sec.active .nm { color: var(--ink); font-weight: 600; }

.side-foot {
  margin-top: 20px;
  font-size: 11px;
  color: var(--ink-faint);
  text-align: center;
  letter-spacing: 1px;
}

/* 移动端：目录横向吸顶 */
@media (max-width: 880px) {
  .sidebar {
    position: sticky;
    top: 0;
    height: auto;
    z-index: 50;
    background: var(--cream);
    padding: 10px 0;
    overflow-x: auto;
    overflow-y: hidden;
    border-bottom: 1px solid var(--line);
  }
  .side-inner { padding-left: 14px; }
  .side-title, .side-foot { display: none; }
  .days { display: flex; gap: 8px; }
  .day { margin-bottom: 0; min-width: 160px; }
  .day-label { border-bottom: none; }
  .secs { display: none; }
}
</style>
