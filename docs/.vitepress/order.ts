// ── order.json（严格 JSON）侧边栏顺序与分组解析 ──
//
// 文件格式与使用说明见项目根目录 CLAUDE.md；此处只保留实现约定：
//   · 根目录是数组；字符串 = 文章文件名，对象 = { text, collapsed?, bold?, divider?, items } 分组。
//     collapsed 默认 true（收起），null = 不可折叠；bold / divider 覆盖全站外观配置。
//   · items 可无限递归；VitePress 网页端从根级算起最多渲染 6 级。
//   · 未列出的文章按拼音序追加到根级末尾；index.md 由代码固定置顶。
//   · 自动纠正只在内容确有变化时重写文件，且输出为标准 JSON。

import fs from 'node:fs'
import path from 'node:path'

/** 与 VitePress DefaultTheme.SidebarItem 兼容的最小子集；sb-* 为本项目私有字段 */
export interface SidebarItem {
  text?: string
  link?: string
  items?: SidebarItem[]
  collapsed?: boolean
  sbBold?: boolean
  sbDivider?: boolean
}

export interface OrderGroup {
  text: string
  collapsed?: boolean | null
  bold?: boolean
  divider?: boolean
  items: OrderEntry[]
}

export type OrderEntry = string | OrderGroup

export interface MdItem {
  name: string
  text: string
}

/** 规范化文件名：\ → /、去 ./、统一补 .md；只接受本目录内的文件 */
function normalizeName(raw: string): string | null {
  let name = raw.trim().replace(/\\/g, '/').replace(/^\.\//, '')
  if (name.endsWith('.md')) name = name.slice(0, -3)
  if (!name || name.includes('/') || name === '.' || name === '..') return null
  return name
}

/** text 会经 v-html 渲染，先转义防止 order.json 注入 HTML */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** 把分组级样式覆盖编码进 text 的 class，由 sidebar.config.ts 注入的 CSS 响应 */
function styledText(group: OrderGroup): string {
  const classes: string[] = []
  if (group.bold === true) classes.push('sb-bold')
  if (group.bold === false) classes.push('sb-normal')
  if (group.divider === true) classes.push('sb-divider')
  if (group.divider === false) classes.push('sb-no-divider')
  const text = escapeHtml(group.text)
  return classes.length ? `<span class="${classes.join(' ')}">${text}</span>` : text
}

function parseOrderFile(raw: string, file: string): OrderEntry[] | null {
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) {
      console.warn(`[sidebar] ${path.basename(path.dirname(file))}/order.json 根节点必须是数组，已忽略该文件`)
      return null
    }
    return data as OrderEntry[]
  } catch (error) {
    console.warn(`[sidebar] ${path.basename(path.dirname(file))}/order.json 解析失败，已回退到拼音序：${(error as Error).message}`)
    return null
  }
}

/**
 * 读取目录的 order.json，生成该目录的完整侧边栏（含顶层分组）。
 * 返回 null 表示目录没有 order.json，调用方按原逻辑生成纯拼音序侧边栏。
 */
export function buildSidebarFromOrder(
  fullDir: string,
  dir: string,
  sectionText: string,
  mdItems: MdItem[]
): SidebarItem[] | null {
  const file = path.join(fullDir, 'order.json')

  if (!fs.existsSync(file)) {
    if (fs.existsSync(path.join(fullDir, 'order'))) {
      console.warn(`[sidebar] ${path.basename(fullDir)}/order 是旧格式，请重命名为 order.json 并转换为数组结构`)
    }
    return null
  }

  const raw = fs.readFileSync(file, 'utf-8')
  const entries = parseOrderFile(raw, file)
  if (!entries) return null

  const label = `${path.basename(fullDir)}/order.json`
  const textOf = new Map(mdItems.map(item => [item.name, item.text]))
  const known = new Set(mdItems.map(item => item.name).filter(name => name !== 'index'))
  const seen = new Set<string>()
  const changes: string[] = []
  let changed = false

  /** 递归清洗条目，depth 从 1（VitePress 根级）算起 */
  function clean(entry: unknown, depth: number, loc: string): OrderEntry | null {
    if (typeof entry === 'string') {
      const name = normalizeName(entry)
      const canonical = name === null ? null : `${name}.md`
      if (!canonical || canonical !== entry.trim()) {
        changes.push(`${loc}: 格式 "${entry}" → "${canonical ?? '无效路径'}"`)
        changed = true
      }
      if (name === null) {
        changes.push(`${loc}: 移除 "${entry}"（不是本目录内的 .md 文件）`)
        return null
      }
      if (name === 'index') {
        changes.push(`${loc}: 移除 "${entry}"（index.md 由代码置顶）`)
        return null
      }
      if (seen.has(name)) {
        changes.push(`${loc}: 移除重复项 "${entry}"`)
        return null
      }
      if (!known.has(name)) {
        changes.push(`${loc}: 移除 "${entry}"（目录中不存在）`)
        return null
      }
      seen.add(name)
      return canonical!
    }

    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>
      if (typeof obj.text !== 'string' || !obj.text.trim() || !Array.isArray(obj.items)) {
        changes.push(`${loc}: 分组缺少有效的 text 或 items，已移除`)
        changed = true
        return null
      }

      // 未写 collapsed 时默认收起；显式 null 表示不可折叠
      let collapsed: boolean | null = true
      if (obj.collapsed !== undefined) {
        if (typeof obj.collapsed === 'boolean' || obj.collapsed === null) {
          collapsed = obj.collapsed
        } else {
          changes.push(`${loc}: collapsed 不是布尔值或 null，已回退为 true（收起）`)
          changed = true
        }
      }

      const styleFlags: Partial<Pick<OrderGroup, 'bold' | 'divider'>> = {}
      for (const key of ['bold', 'divider'] as const) {
        if (obj[key] === undefined) continue
        if (typeof obj[key] === 'boolean') {
          styleFlags[key] = obj[key] as boolean
        } else {
          changes.push(`${loc}: ${key} 不是布尔值，已忽略`)
          changed = true
        }
      }

      if (depth >= 6) {
        console.warn(`[sidebar] ${label} ${loc}: 位于第 ${depth} 级；VitePress 最多渲染 6 级，其子项不会显示`)
      }

      const items = obj.items
        .map((child, index) => clean(child, depth + 1, `${loc}.items[${index}]`))
        .filter((item): item is OrderEntry => item !== null)

      if (items.length === 0) {
        changes.push(`${loc}: 分组为空，已移除`)
        changed = true
        return null
      }

      return {
        text: obj.text.trim(),
        collapsed,
        ...styleFlags,
        items,
      }
    }

    changes.push(`${loc}: 无法识别的条目，已移除`)
    changed = true
    return null
  }

  const cleaned = entries
    .map((entry, index) => clean(entry, 1, `[${index}]`))
    .filter((entry): entry is OrderEntry => entry !== null)

  // 漏列的文章按显示文字拼音序追加到根级末尾
  const missing = [...known]
    .filter(name => !seen.has(name))
    .sort((a, b) => (textOf.get(a) ?? a).localeCompare(textOf.get(b) ?? b, 'zh'))
  for (const name of missing) {
    cleaned.push(`${name}.md`)
    changes.push(`追加 "${name}.md"（清单未列出）`)
    changed = true
  }

  if (changed) {
    fs.writeFileSync(file, JSON.stringify(cleaned, null, 2) + '\n', 'utf-8')
    console.log(`[sidebar] ${label} 已自动纠正 ${changes.length} 处：\n  ` + changes.join('\n  '))
  }

  function resolve(entry: OrderEntry): SidebarItem {
    if (typeof entry === 'string') {
      const name = entry.replace(/\.md$/, '')
      return {
        text: textOf.get(name) ?? name,
        link: `/${dir}/${name === 'index' ? '' : name}`,
      }
    }
    return {
      text: styledText(entry),
      ...(entry.collapsed === null ? {} : { collapsed: entry.collapsed ?? true }),
      sbBold: entry.bold,
      sbDivider: entry.divider,
      items: entry.items.map(resolve),
    }
  }

  return [{
    text: sectionText,
    items: [
      { text: '首页', link: `/${dir}/` },
      ...cleaned.map(resolve),
    ],
  }]
}
