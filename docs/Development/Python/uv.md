---
title: uv
---

# {{ $frontmatter.title }}

> 本文暂时以 Windows 系统为例，以后笔者有 uv 在其他系统上的使用经验后，会尽快补充。

[uv](https://docs.astral.org.cn/uv/) 是 Astral 用 Rust 写的 **Python 包管理器与项目管理器**，一个独立的二进制文件，是一个集：
- python
- pip
- pipx
- [pip-tools](https://pypi.org/project/pip-tools/)：管理依赖锁文件
- [poetry](https://python-poetry.org)：比 pip 更高级的新型包管理器，支持项目式依赖管理
- pyenv：管理多个 Python 版本
- virtualenv
- twine：上传 wheel 到 PyPI

等，于一身的工具，本质上还是在调用它们，不存在 uv 私有生态；甚至不需要安装它们，功能比它们的集合的还要多。

如果同时安装了 uv 和上述列表提及的工具，**不建议卸载后者**，因为不少工具还依赖它们本身。

uv 官方宣称**比 pip 快 10–100 倍**，来源是 Rust 实现、并行下载、以及全局缓存 + 硬链接（reflink）去重。这个数字的意义不在于“装包快了几秒”，而在于，每次都隔离的成本降到几乎为零之后，隔离才可能变成默认行为。这也是它出现在各种工具链文档里的真正原因。

有人说，我**不需要锁、解释器管理这些功能啊，为什么还要用 uv 呢**？其实在这种情况下，用 uv 也更加方便，下文会分使用需求来讨论 uv 的用法。

## 安装、更新、卸载 uv
uv 不是官方 PyPA 工具，要单独安装，请参考 [uv 官方安装文档](https://docs.astral.org.cn/uv/getting-started/installation/)，提供的方法属于用户级安装。卸载方法见同一页面的 Uninstallation 一节。

也需要单独更新：
```bash
uv self update
```

## uv 对 Python 解释器的管理
使用 uv 不需要先有 Python。uv 会自己下载 Python，而且默认优先用它自己下载的那份。

上述行为是默认情况下的，但这会带来一个困扰——**偷偷塞私货且难以找到**。uv 根据项目的依赖，神不知鬼不觉地自动下载了本机没有的 Python 版本，下次在另一个项目创建虚拟环境时，用的是你印象中你没有安装过的 Python 版本，命令行里尝试使用该版本的Python，找不到，如果是在Windows也在【设置 -> 应用 -> 安装的应用】找不到，搞得你不知道这个版本从哪里冒出来的。我亲身经历过这种情况，所以在讨论如何把 uv 用在 Python 项目之前，有必要了解 uv 管理 Python 解释器的机制。



### uv 眼中的两种 Python 来源
uv 把解释器分为系统和托管两类，默认优先使用托管版。
#### system Python（系统）
系统装的、或别的工具装的。官方特别说明，uv 不区分「操作系统装的」和「其他工具管的」——用 pyenv 装的 Python，在 uv 眼里也算 system。
#### managed Python（托管）
uv 自己下载安装的，存放在 uv 的私有目录里。用 `uv python dir` 可查询该目录，往往为用户级，且不在 PATH 里。我这边情况如下：
```
%APPDATA%\uv\python\                        ← 托管解释器本体
├── cpython-3.12-windows-x86_64-none\        ← minor 版本目录（软链接）
├── cpython-3.12.16-windows-x86_64-none\     ← 真实目录
├── .gitignore
└── .lock
```
卸载 uv 本体不会清掉这个目录，因为它和 uv 的可执行文件没有绑定关系。

托管解释器不进 PATH，但会按 PEP 514 规范在 Windows 注册表里登记，位置是：

```
HKCU\Software\Python\Astral\CPython3.12.16
```

这带来两个可见效果：

- `py -0p` 会把它列出来，但形式和其他 Python 不同——是 `-V:Astral/CPython3.12.16`，不是 `-V:3.13`。**这就是它「藏得深但不是完全隐形」的原因**：要专门去找才会注意到。
- `py -V:Astral/CPython3.12.16` 可以精确调用它（实测正常输出）。

需要留意的是，这个注册表项也可能是指向已删目录的失效条目。

### 修改默认行为
为了解决上述由默认行为造成的困扰，依靠如下设置，写入在 [「配置」一节](#配置) 提到的文件中。

**① `python-downloads`：下载要不要你点头**

| 取值 | 含义 |
|---|---|
| `automatic`（**默认**） | 只要需要就自动下载，不问 |
| `manual` | 不自动下载，但 `uv python install <版本>` 这条显式安装放行 |
| `never` | 完全禁止下载，连显式安装也禁掉 |

如果只是临时禁止自动下载，请在相应 uv 命令中使用 `--no-python-downloads`选项。

**② `python-preference`：解释器优先级**

| 取值 | 含义 |
|---|---|
| `managed`（**默认**） | 优先用托管版本，其次系统版本 |
| `system` | 优先用系统版本，其次托管版本 |
| `only-managed` | 只用托管版本，等价 `--managed-python` |
| `only-system` | 只用系统版本，等价 `--no-managed-python` |

若要临时强制 uv 使用系统 Python，请在相应 uv 命令中使用 `--no-managed-python`选项。

### 相关命令：`uv python`

::: details uv python
```bash
  管理 Python 版本和安装。
  更多信息：https://docs.astral.sh/uv/reference/cli/#uv-python。

  列出所有可用的 Python 安装：

    uv python list

  安装某个版本的 Python：

    uv python install 版本

  卸载某个版本的 Python：

    uv python uninstall 版本

  搜索某个版本的 Python 安装：

    uv python find 版本

  锁定当前项目使用特定版本的 Python：

    uv python pin 版本
    （会写入 `.python-version` 文件；全局 pin 时加上 `--global`）

  显示 uv Python 安装目录：

    uv python dir
```
:::


## uv 轻量级工作流
这里的轻量指的是，只需要在工作目录中搭建虚拟环境、安装和卸载包，跑通工作目录的 Python 项目，不需要锁、管理 Python 版本、git 等。

```bash
# 在当前目录创建虚拟环境
uv venv

# 安装和卸载包。成功运行的前提是当前目录有虚拟环境
uv pip install 包名
uv pip uninstall 包名
# 列出已安装的包及版本
uv pip list

# 运行程序
uv run xyz.py
```

上述步骤只会写入 `.venv` 目录。这比 `python -m venv .venv`、`pip install` 这套流程简单多了，因为不需要每次都显式激活、反激活虚拟环境。

## uv 工程化工作流
这才是完整地使用 uv，集成了锁、管理 Python 版本、git 等功能，是开发者的常用选项。

### 新建项目
在指定目录中创建一个新的 Python 项目，不指定时为当前目录：
```bash
uv init 路径/到/目录
```
这会在指定目录创建如下文件或目录：
- git 相关
  - `.git/`：`git init` 的结果。
  - `.gitignore`：里面写了默认的内容
- 项目描述文件
  - `pyproject.toml`：项目的描述文件，包含项目元数据、依赖项、配置等。
- python 版本
  - `.python-version`：记录项目实际使用的 Python 版本

### 配置
涉及如下文件：
- 项目内的 `pyproject.toml`
- `uv.toml`：项目级和用户级都会有

如果项目内同时有 `pyproject.toml` 和 `uv.toml`，则会以后者为准。此时前者中的
```toml
tool.uv.xyz
```
键，相当于后者中的
```
xyz
```
键。本文以在 `pyproject.toml` 中配置为例。

#### 约束特定包的安装索引
以 PyTorch 为例，在默认索引 PyPI 中下载时，安装的是 CPU 版本，用不了 GPU，所以根据 PyTorch 官方的指示，需要指定另一个安装索引，在 `pyproject.toml` 中加入如下配置即可：
```toml
[[tool.uv.index]]
name = "pytorch-cu134"
url = "https://download.pytorch.org/whl/cu134"
explicit = true

[tool.uv.sources]
torch = { index = "pytorch-cu134" }
torchvision = { index = "pytorch-cu134" }
```
这会将 `torch` 和 `torchvision` 包的安装索引设置为 `https://download.pytorch.org/whl/cu134`。

- **`default = true`**：让对应索引代替 PyPI 作为默认索引。
- **`explicit = true`**：只有显式安装在`[tool.uv.sources]`指定了这个索引为 index 的包（在这里为 `torch` 和 `torchvision`）时，才走这个索引，其余照旧走默认索引。

什么叫显式安装呢？在 `uv add` 中为参数的包，才是显式安装的包。例如，`uv add ultralytics`，如果之前没有安装 `ultralytics` 的依赖 `torch` 和 `torchvision`，则安装的这两个依赖还是 CPU 版本，因为它们是依赖，不是显式指定的。


### 包管理
#### .py 文件 import 的包
在项目的虚拟环境中安装包，如果没有虚拟环境会自动创建 `.venv` 后再安装：
```bash
uv add 包名
```

移除包：
```bash
uv remove 包名
```

上述操作都会写入 `pyproject.toml` 以及 `uv.lock`（**uv 锁文件**，也就是本文说的锁）。

**不要修改锁文件**，因为它记录一系列事实。

> 在[「轻量级工作流」](#uv-轻量级工作流)提到的 `uv pip install`，不涉及锁，不会写入`pyproject.toml` 和 `uv.lock`。

列出已安装的包及版本：
```bash
uv pip list
```

查看已安装包的依赖树：
```bash
uv tree
```

#### 像应用软件一样使用的包
相当于 pipx。
::: details uv tool
```bash
  安装和运行由 Python 软件包提供的命令。
  更多信息：https://docs.astral.sh/uv/reference/cli/#uv-tool。

  运行一个来自软件包的命令，而不安装它：

    uv tool run 命令
    （uv tool run 可简写为 uvx）

  在系统范围内安装一个 Python 软件包：

    uv tool install 软件包

  升级已安装的 Python 软件包：

    uv tool upgrade 软件包

  卸载一个 Python 软件包：

    uv tool uninstall 软件包

  列出系统范围内已安装的 Python 软件包：

    uv tool list

查询安装 Python 软件包的目录

    uv tool dir
```
:::

### 运行脚本或命令
```bash
uv run 路径/到/脚本.py
uv run 命令
```

### 锁
锁指的是 `uv.lock` ，记录了项目虚拟环境的实际情况。上锁指的是写入 `uv.lock` 文件。默认情况下会自动上锁，使得锁记录的情况与项目实际情况实时同步，比如运行了 `uv add` 等命令后。

`uv lock` 就是上锁的命令，在启用自动上锁的情况下，这个命令几乎不需要手动执行。

### 同步
根据项目中的 `uv.lock`，`pyproject.toml`，`uv.toml`，同步项目的虚拟环境，即**同步**：
```bash
uv sync
```
在自动上锁的情况下，虚拟环境本来就是与上述文件同步的，但依然有一些情形需要手动同步：
- 用不会写入上述文件的手段更改虚拟环境，例如
  - `uv pip install`
  - `rm -rf .venv`
- clone 或 拉取了 uv 项目的 GitHub 仓库，往往 gitignore 了 `.venv`，但保留了 `uv.lock`，`pyproject.toml`，`uv.toml` 这些文件。


## 清理类工作：`uv cache`
::: details uv cache
```bash
  Manage uv's global cache directory.
  More information: https://docs.astral.sh/uv/reference/cli/#uv-cache.

  Show the cache directory path:

    uv cache dir

  Clean the entire cache (removes all cached packages and environments):

    uv cache clean

  Clean the cache for specific packages:

    uv cache clean package1 package2 ...

  Prune all unreachable objects from the cache:

    uv cache prune

  Prune cache optimized for CI environments like GitHub Actions:

    uv cache prune --ci

  Use a specific cache directory:

    uv cache clean --cache-dir path/to/cache

  Clean cache with verbose output:

    uv cache clean --verbose
```
:::
