---
title: nano
alias: [Nano, NANO]
os: [Linux, macOS]
category: [Development, Utility]
tags: [Editor, Text Editor] 
description: 轻量文本编辑器
---

# {{ $frontmatter.title }}

**Description：** {{ $frontmatter.description }}。

| 适用系统 | 类型 | 标签 |
| --- | --- | --- |
| {{ $frontmatter.os.join(', ') }} | {{ $frontmatter.category.join(', ') }} | {{ $frontmatter.tags.join(', ') }} |

---

`nano`的配置文件分为系统配置文件和用户配置文件。
```bash
$ whereis nanorc
nanorc: /etc/nanorc /usr/share/man/man5/nanorc.5.gz
```
说明系统配置文件为`/etc/nanorc`。不过为了保证安全性，我们还是使用用户配置文件`~/.nanorc`。默认是没有这个文件的，新建一个即可。
```bash
nano ~/.nanorc    # 有则打开，无则新建再打开，然后编辑
```
## 设置tab键空格数
尝试在配置文件中查找“tab”字眼。如果是用nano打开的配置文件，则按 `Ctrl + W` 键，输入“nano”并按回车即可找到如下内容：
```bash
## Use this tab size instead of the default; it must be greater than 0.
set tabsize 8
```
将8改为4，则设置tab键的长度为四个空格。
## 显示行号
- 临时显示
按`Alt + Shift + 3`即可显示或取消显示行号。另外，按`Ctrl + C`显示当前行的行号，还有文档百分比、光标位置、文档字数等信息。
- 永久显示
    在配置文件末尾加上如下语句即可：
    ```bash
    # Show linenumbers
    set linenumbers
    ```