// 高德地图 URI 工具
// - callnative=1：手机端唤起高德 APP，PC 端打开网页版
// - 坐标系：gcj02（高德本身）

function hasCoord(p) {
  return p && typeof p.lng === 'number' && typeof p.lat === 'number'
}

/** 在地图上查看单个地点 */
export function viewPlace(place) {
  if (hasCoord(place)) {
    return `https://uri.amap.com/marker?position=${place.lng},${place.lat}&name=${encodeURIComponent(place.name)}&callnative=1`
  }
  return `https://uri.amap.com/search?keyword=${encodeURIComponent(place.amapQuery || place.name)}&city=长沙&callnative=1`
}

/** 导航前往某地点（起点用用户当前定位） */
export function navigateTo(place) {
  if (hasCoord(place)) {
    return `https://uri.amap.com/navigation?to=${place.lng},${place.lat},${encodeURIComponent(place.name)}&mode=walk&callnative=1`
  }
  return `https://uri.amap.com/search?keyword=${encodeURIComponent(place.amapQuery || place.name)}&city=长沙&callnative=1`
}

/** 两地点之间的路线（A → B） */
export function routeBetween(a, b) {
  if (hasCoord(a) && hasCoord(b)) {
    return `https://uri.amap.com/navigation?from=${a.lng},${a.lat},${encodeURIComponent(a.name)}&to=${b.lng},${b.lat},${encodeURIComponent(b.name)}&mode=walk&callnative=1`
  }
  // 降级：打开 B 的搜索
  return `https://uri.amap.com/search?keyword=${encodeURIComponent(b.amapQuery || b.name)}&city=长沙&callnative=1`
}

export function openView(place) { window.open(viewPlace(place), '_blank') }
export function openNavigate(place) { window.open(navigateTo(place), '_blank') }
export function openRoute(a, b) { window.open(routeBetween(a, b), '_blank') }
