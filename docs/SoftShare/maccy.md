---
title: Maccy
alias: [maccy]
os: [macOS]
category: [Utility]
tags: [Multi Clipboard]
description: macOS下的一款简易多重剪贴板
---

# {{ $frontmatter.title }}

[官网](https://maccy.app/)

[GitHub 仓库](https://github.com/p0deje/Maccy/tree/master)

**Description：** {{ $frontmatter.description }}。

| 适用系统 | 类型 | 标签 |
| --- | --- | --- |
| {{ $frontmatter.os.join(', ') }} | {{ $frontmatter.category.join(', ') }} | {{ $frontmatter.tags.join(', ') }} |

---

## 安装与设置
```zsh
brew install maccy
```
Maccy 默认的快捷键，比如打开的快捷键 `⌘⇧C`，容易与其他应用冲突，建议修改。就像我在 Diodon 设置的快捷键是 `Alt + P`，我给 Maccy 设置的快捷键是 `⌥P`。

## 使用
Maccy 的用法几乎与 [Diodon](#Diodon.md) 完全相同。但比 Diodon 更高级的一点是，当长时间选择某个项时，会自动展开该项的编辑页面，用户可以编辑该项剪贴板的内容，如下图所示。
![使用 Maccy](assets/maccy-1.png)

