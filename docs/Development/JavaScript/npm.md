---
title: npm软件包管理
---

# {{ $frontmatter.title }}

## 什么是 npm
NPM 总是与 [Node.js（Node）](https://nodejs.org/zh-cn/download)、[NVM](https://github.com/nvm-sh/nvm)、NPX 关联，以下是它们之间的关系，理清了这些，才知道它们的概念。

```text
  [ NVM (Node Version Manager) ]  <-- Manages multiple Node environments
               │
         ┌─────┴─────┐
      [Node v20]  [Node v22]      <-- The JavaScript runtime environments
         │
   ┌─────┴─────┐
[ NPM ]     [ NPX ]               <-- Tools that come bundled with Node
   │           │
Installs    Executes
Packages    Packages
```
这个体系是跨平台的，可以在 Windows、macOS 和各类 Linux/Unix 系统上运行。

## 环境搭建
以下步骤搭建了上面的体系。
```bash
# 下载并安装 nvm，如果想移除，参照 https://github.com/nvm-sh/nvm#manual-uninstall
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash

# 代替重启 shell，或执行 source ~/.bashrc
\. "$HOME/.nvm/nvm.sh"

# 下载并安装 Node.js：
nvm install 24

# 验证 Node.js 版本：
node -v # Should print "v24.18.0".

# 验证 npm 版本：
npm -v # Should print "11.16.0".
```

## 软件包管理：NPM
### 安装
#### 本地安装
```bash
npm install <package_name>
```
这并不等于用户级安装，因为用户级安装指的是将可执行文件安装到`.local/bin`下，但 `npm install <package_name>` 的工作原理并非如此，而采取如下步骤：
1. 检查当前目录是否存在`package.json` 和 `package-lock.json` 文件、`node_modules` 目录，如果没有则新建。
2. 根据 `<package_name>` 在`package.json` 和 `package-lock.json` 文件中新增软件包名称和版本。两者的文件内容有区别，前者是**期望**（大概要什么）后者是**现实**（精准记录了最终装了什么）。
    > 比如你去餐厅，点了一碗牛肉面，服务员问你要不要辣，你说都可以，那么“牛肉面”就是期望；最终上了一份辣的牛肉面，那么“辣的牛肉面”就是现实。可以修改 `package.json` 但一定不要修改 `package-lock.json`。

3. 将 `package.json` 和 `package-lock.json` 提及的软件包安装在 `node_modules`目录下，相应的可执行文件在 `node_modules/.bin`目录下。判断逻辑为：
	```text
				运行 npm install
	                     │
	          ┌──────────┴──────────┐
	       有 lock       		没有 lock 
	          │                     │
	    ┌─────┴─────┐               │
	 有 json    没有 json         只根据 package.json 下载最新版本
	    │           │               │
	    │           ▼               ▼
	    │     严格按 lock 下载     自动生成新 lock 文件
	    │     并【逆向生成】json
	    ▼
	检查 json 和 lock 是否冲突？
	    │
	    ├─► 一致：严格按 lock 下载，100% 还原环境。
	    │
	    └─► 不一致（手动改了json）：以 json 为准下载，并【更新】lock 文件。

	（lock 指 package-lock.json，json 指 package.json）
	```
	上面的决策树回答了“听谁的”的问题。如果 `node_modules` 原本就存在，则会检查`node_modules`内的软件包是否符合要求，添加缺失的软件包、修改不对的版本、删除多余的软件包。

有点像 Python 虚拟环境，安装在哪里都行，起到隔离的作用，不会破坏用户和系统环境。Python 虚拟环境是为 Python 项目的开发服务的，而 NPM 呢？也是为 Node.js 项目的开发服务的！所以上述的“当前目录”是**一个 Node.js 项目的目录**。

如果 `<package_name>` 为空，即
```
npm install
```
则不会新增任何软件包，跳过第二步。

##### 生产依赖和开发依赖
上文提到，当前目录是一个 Node.js 项目目录，`package.json` 和 `package-lock.json` 记录的软件包其实就是这个项目的依赖包，有生产依赖和开发依赖之分：
* **dependencies（生产依赖）**： 项目在生产环境运行时必不可少的包（例如：Express 框架、Vue、React、Lodash 等）。
* **devDependencies（开发依赖）**： 仅在构建和开发阶段需要的工具（例如：代码检查工具 ESLint、打包工具 Webpack/Vite、测试框架 Jest、TypeScript 编译器等）。这些代码最终不会被打包发送给最终用户。

`npm install <package_name>` 默认将软件包添加到生产依赖中。加上 `--save-dev`（或 `-D`）选项，则添加到开发依赖。在 `package.json` 中体现为写入位置的不同：
```json
// package.json 内部对比示例
{
  "name": "my-project",
  "version": "1.0.0",
  
  // 1. 不加 -D：写入到 dependencies（生产依赖）
  "dependencies": {
    "express": "^4.18.2" 
  },

  // 2. 加上 -D：写入到 devDependencies（开发依赖）
  "devDependencies": {
    "eslint": "^8.56.0",
    "typescript": "^5.3.3"
  }
}
```

当项目部署到服务器时，如果运行 npm install --production，npm 将只会安装 dependencies 中的包，从而大幅缩短构建时间并节省服务器磁盘空间。


##### 作为开发者，如何对待`package.json` 和 `package-lock.json`？

为了避免“在我的电脑上明明是好的，换台电脑就报错”的尴尬情况，请遵循以下**最佳实践**：

**1. 📁 都要提交到 Git 仓库**
- `package.json` 和 `package-lock.json` **都必须**提交到你的 Git 代码仓库（比如 GitHub/Gitee）。
- 这样，当别人（或未来的你）在另一台电脑上拉取代码，运行 `npm install` 时，由于有 `package-lock.json` 的存在，NPM 就能瞬间完美复刻你今天安装的、一模一样的 `node_modules` 环境。

**2.  ⛔ 不要手动修改 package-lock.json**

永远不要用编辑器去手动改 `package-lock.json`。如果依赖冲突了或者想更新，使用 `npm install <packagename>@version` 或者 `npm update`，让 NPM 自己去更新它。

**3. 🚀 避坑指南：在服务器部署或团队拉取代码时**

当你在生产服务器上部署项目，或者团队成员刚从 Git 上拉取了最新的代码，最稳妥的安装命令不是 `npm install`，而是：

```bash
npm ci

```

* **`ci` 代表 Clean Install**。它是一个专门为自动化构建和部署设计的命令。
* 它会**严格只看** `package-lock.json`，如果发现它和 `package.json` 有不一致，会直接报错而不是去更新它。并且它在安装前会删掉旧的 `node_modules`，确保安装结果 100% 纯净和一致。





























#### 全局安装
```bash
sudo npm install -g <package_name>
```
会将可执行文件连接到 `/usr/bin` 目录下，实现了全局安装。

### 卸载
这还用说吗？`uninstall` 就完啦！
```bash
sudo npm uninstall <package_name>
```

## 执行软件：NPX
这里主要针对的是执行本地安装的软件包。要在项目根目录下执行：
```bash
npx <command> [...args]
```
等效于 `./node_modules/.bin/<command> [...args]`

