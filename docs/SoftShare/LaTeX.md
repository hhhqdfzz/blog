---
title: LaTeX
alias: [texlive, tex, latex]
os: [Windows, Linux, macOS]
category: [Development]
tags: [typeset, 排版]
description: 排版语言
---

# {{ $frontmatter.title }}

**Description：** {{ $frontmatter.description }}。

| 适用系统 | 类型 | 标签 |
| --- | --- | --- |
| {{ $frontmatter.os.join(', ') }} | {{ $frontmatter.category.join(', ') }} | {{ $frontmatter.tags.join(', ') }} |

---


## 安装 LaTeX 的编译引擎
### Windows：TexLive
1. 获取安装包，即 [TexLive 清华源](https://mirrors.tuna.tsinghua.edu.cn/CTAN/systems/texlive/Images/) 中的 `texlive.iso` 文件。
2. 双击打开 texlive.iso，以管理员身份运行其中的 `install-tl-windows.bat`。 
3. 出现一个命令行小黑框，然后出现 GUI 界面，这里的 Installation root 就是你的安装路径，可以修改到其他存储盘，这里的安装 TeXworks 前端可以不勾选，因为我们之后的操作都会在 VSCode 中编译，所以可以取消掉勾选，然后选择 Advanced。  
![TeX Live Installer](assets/latex-1.jpg)
4. 打开左下角的 Customize, 这里是让你选择语言的, 只要勾选 Chinese 和 UK/US 就可以了, 其他语言可以不选择, 这样能节约很多存储空间。 
![TeX Live Installer -> Advanced](assets/latex-2.jpg)
5. 点击“安装”，全程约半个小时，只要挂在那边就行了。 


### Linux：TexLive
```bash
sudo apt install texlive-full texlive-xetex
```
### macOS：MacTeX
由于不需要 MacTex 的前端，所以安装 no-gui 版本。
```zsh
brew install --cask mactex-no-gui
```
安装目录为 `/usr/local/texlive`，并创建全局软链入口 `/Library/TeX/texbin`，写入 PATH 环境变量。在 `/opt/homebrew/Caskroom/mactex-no-gui/` 中写入缓存，里面有较大的 `.pkg` 文件，可以按如下方式清理缓存：
```zsh
brew cleanup --prune=all
```

重启终端，验证安装：
```zsh
xelatex --version
lualatex --version
tlmgr --version
```

需要 [安装 Noto Serif CJK SC 字体](../OS/macOS/字体.md)，其他字体类推：
```zsh
# 确认 cask 名，匹配名称同时有 noto，serif，cjk 和 font- 的软件包，不区分大小写
brew search --cask '/(?i)(?=.*noto)(?=.*serif)(?=.*cjk)(?=.*font-)/'

# 装到 ~/Library/Fonts，无需 sudo
brew install --cask font-noto-serif-cjk-sc

# 验证
fc-match "Noto Serif CJK SC"
```

根据 .pkg 包软件一般的卸载流程，卸载 `mactex-no-gui` 的方法为：
```zsh
# 1. 移除brew cask记录
brew uninstall --cask mactex-no-gui

# 2. 删除TeXLive主程序目录
sudo rm -rf /usr/local/texlive

# 3. 删除TeX全局符号链接目录
sudo rm -rf /Library/TeX

# 4. 删除PATH配置文件
sudo rm -f /etc/paths.d/TeX

# 5.（可选）清除pkg数据库receipt
sudo pkgutil --forget org.tug.mactex.texlive2026
```


## 部署到 Visual Studio Code
在 Visual Studio Code 中安装 LaTeX Workshop 插件，在 `settings.json` 中加入如下语句：

::: details 展开 LaTeX Workshop 完整配置
```json
"latex-workshop.latex.tools": [
  {
    "name": "xelatex",
    "command": "xelatex",
    "args": [
      "-shell-escape",
      "-synctex=1",
      "-interaction=nonstopmode",
      "-file-line-error",
      "%DOC%"
    ]
  },
  {
    "name": "pdflatex",
    "command": "pdflatex",
    "args": [
      "-shell-escape",
      "-synctex=1",
      "-interaction=nonstopmode",
      "-file-line-error",
      "%DOC%"
    ]
  },
  {
    "name": "lualatex",
    "command": "lualatex",
    "args": [
      "-shell-escape",
      "-synctex=1",
      "-interaction=nonstopmode",
      "-file-line-error",
      "%DOC%"
    ]
  },
  {
      "name": "bibtex",
      "command": "bibtex",
      "args": [
          "%DOCFILE%"
      ]
  }
],
"latex-workshop.latex.recipes": [
  {
    "name": "XeLaTeX",
    "tools": [
      "xelatex"
    ]
  },
  {
    "name": "PDFLaTeX",
    "tools": [
      "pdflatex"
    ]
  },
  {
    "name": "LuaLaTeX",
    "tools": [
      "lualatex"
    ]
  },
  {
    "name": "latexmk",
    "tools": [
      "latexmk"
    ]
  },
  {
    "name": "BibTeX",
    "tools": [
      "bibtex"
    ]
  },
  {
    "name": "pdflatex -> bibtex -> pdflatex*2",
    "tools": [
      "pdflatex",
      "bibtex",
      "pdflatex",
      "pdflatex"
    ]
  },
  {
    "name": "xelatex -> bibtex -> xelatex*2",
    "tools": [
      "xelatex",
      "bibtex",
      "xelatex",
      "xelatex"
    ]
  }
],
"latex-workshop.view.pdf.internal.synctex.keybinding": "double-click",
"latex-workshop.latex.autoBuild.run":"onFileChange",
"latex-workshop.intellisense.package.enabled": true,
"files.autoSave": "afterDelay",
```
:::

这样就完成了 LaTeX 在 Visual Studio Code 的安装和配置。这个配置在 Windows 中也适用。
