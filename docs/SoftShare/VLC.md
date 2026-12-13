---
title: VLC
alias: [vlc]
os: [Windows, Linux, macOS]
category: [Media]
tags: [Media Player, Player]
description: 媒体播放器
---

# {{ $frontmatter.title }}

[下载页](https://www.videolan.org/vlc/#download)

**Description：** {{ $frontmatter.description }}。

| 适用系统 | 类型 | 标签 |
| --- | --- | --- |
| {{ $frontmatter.os.join(', ') }} | {{ $frontmatter.category.join(', ') }} | {{ $frontmatter.tags.join(', ') }} |

---

### 安装与配置
```bash
sudo apt install vlc
```

设置：工具 -> 偏好设置
![VLC设置](assets/vlc-1.png)

右下角有个“显示设置”，默认为“简明”，本文将选择“简明”时的设置页面称为“设置”，将选择“全部”时的设置页面称为“高级设置”。

说明：
1. 建议设为“从不”。每次放完之后就弹通知，很烦人！！！
2. 建议都取消勾选，否则不能做到同时播放多个音频。

### 视频
#### 各种尺度的跳转
详情见【高级设置 -> 界面 -> 热键设置】，如下图所示。
![各种尺度的跳转设置及热键](assets/vlc-2.png)
可以逐帧跳转，但只支持下一帧，默认快捷键为 `E`。为了尽快定位到上一帧，我将【非常短的跳转长度】设置为 1s，而非默认的 5s。

#### 提取帧
选择菜单栏的【视频 -> 截图】，保存路径见【设置 -> 视频 -> 视频截图】板块，默认保存在用户的 Pictures 目录下。
