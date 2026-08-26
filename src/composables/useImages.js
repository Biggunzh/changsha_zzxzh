// 统一加载 photos / thumbs 资源，Vite 会给每张图正确 hash + 相对路径
// 子路径部署也安全（不依赖绝对路径）
const photoModules = import.meta.glob('../assets/photos/*.webp', { eager: true })
const thumbModules = import.meta.glob('../assets/thumbs/*.webp', { eager: true })

function buildMap(modules) {
  const map = {}
  for (const [path, mod] of Object.entries(modules)) {
    // 文件名（不带扩展）
    const name = path.split('/').pop().replace('.webp', '')
    map[name] = mod.default
  }
  return map
}

export const photoMap = buildMap(photoModules)
export const thumbMap = buildMap(thumbModules)

export function photo(id) {
  return photoMap[id] || ''
}
export function thumb(id) {
  return thumbMap[id] || ''
}
