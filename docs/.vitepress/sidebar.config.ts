// ── 侧边栏外观配置 ──
//
// 这里只放全站默认样式；单个分组可在 order.json 里用 bold / divider 覆盖。
// 默认值保持 VitePress 原生外观：仅 level-0 标题加粗，分组之间没有分割线。

export interface SidebarStyleConfig {
  /** 加粗的层级（0 = 顶层分组，1 = 其下的可折叠分组，依此类推） */
  boldLevels: number[]
  /** 在该层级每个分组上方画分割线；首项不画 */
  dividerLevels: number[]
}

export const SIDEBAR_STYLE: SidebarStyleConfig = {
  boldLevels: [],
  dividerLevels: [],
}

const LEVELS = [1, 2, 3, 4, 5,6]

function validLevels(levels: number[]): number[] {
  return [...new Set(levels.filter(level => Number.isInteger(level) && LEVELS.includes(level)))]
}

/** 生成注入页面的 CSS；层级来自配置，先过滤避免拼出非法选择器 */
export function sidebarStyleCss(config: SidebarStyleConfig): string {
  const bold = validLevels(config.boldLevels ?? [])
    .map(level => `.VPSidebarItem.level-${level} > .item > .text { font-weight: 700 !important; }`)
    .join('\n')

  const divider = validLevels(config.dividerLevels ?? [])
    .map(level => `.VPSidebarItem.level-${level}:not(:first-child) {
  border-top: 1px solid var(--vp-c-divider) !important;
  padding-top: 12px !important;
  margin-top: 12px !important;
}`)
    .join('\n')

  return [
    bold,
    divider,
    // 分组级覆盖：order.json 的 bold / divider 字段写入 text 的 class，这里按 class 响应。
    '.sb-bold { font-weight: 700 !important; }',
    '.sb-normal { font-weight: 500 !important; }',
    `.VPSidebarItem:has(> .item > .sb-divider) {
  border-top: 1px solid var(--vp-c-divider) !important;
  padding-top: 12px !important;
  margin-top: 12px !important;
}`,
    `.VPSidebarItem:has(> .item > .sb-no-divider) {
  border-top: none !important;
  padding-top: 0 !important;
  margin-top: 0 !important;
}`,
  ].filter(Boolean).join('\n')
}
