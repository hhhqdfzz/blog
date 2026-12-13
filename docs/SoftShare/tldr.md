---
title: tldr
alias: [tldr]
os: [Linux]
category: [Utility]
tags: [Manual]
description: man的简易版
---

# {{ $frontmatter.title }}

[官网](https://github.com/tldr-pages/tldr)

**Description：** {{ $frontmatter.description }}。

| 适用系统 | 类型 | 标签 |
| --- | --- | --- |
| {{ $frontmatter.os.join(', ') }} | {{ $frontmatter.category.join(', ') }} | {{ $frontmatter.tags.join(', ') }} |

---

## 安装
### Windows
```powershell
winget install tldr-pages.tlrc
```
### Linux
```bash
pipx install tldr
pipx ensurepath
source ~/.bashrc
```
### macOS
```zsh
brew install tlrc
```

## 常用命令
在任何平台，该工具对应的命令都是 `tldr`。

查看某命令的帮助：
```bash
tldr <command>
```

查看子命令的帮助：
```bash
tldr <command> <subcommand1> <subcommand2> ... <subcommandN>
```
例如 `tldr uv run`，查看 `uv run` 的帮助信息。

更新 tldr 数据。如果 `tldr <command>` 的输出要等很长时间，就需要更新了。
```bash
tldr --update
```
