<div align="center">

# gh-janitor · 仓库清理台

**把吃灰的 GitHub 仓库摊开在一屏里，勾选，然后归档、转私有或删除。**

[![Material Design 3](https://img.shields.io/badge/Material_Design-3-9C432E?style=flat-square&logo=materialdesign&logoColor=white)](https://m3.material.io/)
[![License](https://img.shields.io/github/license/yjlc-pc/gh-janitor?style=flat-square&color=6D5D2E)](LICENSE)
[![Python](https://img.shields.io/badge/python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white)](#快速开始)
[![Runtime](https://img.shields.io/badge/runtime-stdlib_only-4A4458?style=flat-square)](#架构)
[![Last commit](https://img.shields.io/github/last-commit/yjlc-pc/gh-janitor?style=flat-square&color=77574F)](https://github.com/yjlc-pc/gh-janitor/commits/main)
[![Stars](https://img.shields.io/github/stars/yjlc-pc/gh-janitor?style=flat-square&color=9C432E)](https://github.com/yjlc-pc/gh-janitor/stargazers)

<img src="docs/preview-zh.png" width="880" alt="gh-janitor 中文界面">

<sub><a href="README.md">English</a> · <b>简体中文</b> · <a href="docs/preview-dark.png">深色主题</a></sub>

</div>

---

## 它解决什么

账号开久了，仓库会攒成两种垃圾：**一提交就弃坑的**，和**建了就忘、零提交的空壳**。
GitHub 网页端只能一个个点 Settings → Danger Zone，二十个就是二十次心理建设。

gh-janitor 把它们按活跃度分好类，一屏勾完，批量处理。删除还有两道闸。

## 特性

| | |
|---|---|
| 🔍 **自动分类** | 活跃（30 天内）/ 停摆（1–6 个月）/ 久弃（半年以上）/ 空壳（零提交）/ 已归档 |
| 🧪 **演练模式** | 默认开启，所有操作只记录意图不发请求，确认无误再切到「真实执行」 |
| 🗑 **删除双闸** | 弹窗列出仓库名 + 必须手输 `DELETE` 才能点红色按钮 |
| 🏷 **状态不只靠颜色** | 每个徽标都带文字，复选框选中同时填充 + 打勾 |
| 🎨 **Material Design 3** | 单一 seed 展开全套 color roles，light/dark 双 scheme，15 级 type scale |
| 🌐 **中英双语** | 自动跟随浏览器语言，顶栏一键切换，`?lang=zh\|en` 强制指定 |
| 📐 **响应式** | ≥840 用 NavigationRail，<600 卡片操作折行，触控目标全部 ≥48dp |
| 🪶 **零运行时依赖** | 后端只用 Python 标准库，`npm` 只用于生成配色和截图 |

## 快速开始

```bash
git clone https://github.com/yjlc-pc/gh-janitor.git
cd gh-janitor

export GITHUB_TOKEN=ghp_xxx      # 需要 repo 权限；删除仓库还需要 delete_repo
python3 server.py                # 打开 http://127.0.0.1:8770
```

默认清理 token 所属账号的仓库，换账号加一行：

```bash
export GITHUB_OWNER=some-user
```

其他环境变量：`JANITOR_PORT`（默认 8770）。

## 操作流程

1. 左侧（窄屏是顶部 chip）按分类筛选，每类带实时计数
2. 勾选卡片，或点分组右侧「全选 N」
3. 底部选 **归档 / 转私有 / 删除**
4. 演练模式先预演一遍 → 关掉开关 → 再执行

> 归档在 GitHub 上可逆，随时 `unarchive`；删除不可逆（90 天内可在 GitHub 设置里恢复）。

## 安全设计

- **只监听 `127.0.0.1`**，token 只存在于服务端进程，浏览器拿不到
- **默认演练**，写操作必须显式关闭开关
- 删除需手输 `DELETE`，且对话框逐个列出目标仓库
- `POST` 要求 `X-Janitor: 1` 头并校验 `Origin`，阻止跨站调用
- 不加 CSP：本地页面不接收外部输入，而 `default-src 'self'` 会连带拦掉浏览器扩展注入的脚本，制造无关报错

## 架构

```
server.py            # 标准库 ThreadingHTTPServer
  GET  /api/repos    #   仓库列表 + 提交数（并发拉取，5 分钟缓存）
  POST /api/action   #   单个仓库动作，支持 dry_run
  POST /api/refresh  #   强制刷新缓存
static/
  index.html         # 骨架 + SVG 图标 sprite，带 data-i18n 钩子
  styles.css         # M3 组件样式
  tokens.css         # 生成物：34 个颜色角色 × light/dark
  app.js             # 渲染 / 选择 / 批量 / 对话框 / i18n
gen_tokens.js        # seed → tokens.css（material-color-utilities）
shot.js              # puppeteer 交互截图
test-interaction.js  # 复选框与卡片点击回归
```

### 分类规则

| 分类 | 判定 |
|---|---|
| 空壳 | 0 次提交（GitHub 对空仓库返回 409） |
| 已归档 | `archived: true` |
| 活跃 | 30 天内有推送 |
| 停摆 | 30–180 天没动 |
| 久弃 | 超过 180 天没动 |

## 换配色

```bash
node gen_tokens.js '#00696D'   # 任意 seed，重新生成 light/dark 全套角色
```

生成的 `tokens.css` 之外，全项目不允许出现字面量颜色值——样式只写 `var(--md-sys-color-*)`。间距只用 4/8/12/16/24/32/48，圆角只取形状刻度。

## 常见问题

<details>
<summary><b>控制台报「不可以加载或者链接至 file:///」或一堆 CSP 报错？</b></summary>

不是页面问题，是浏览器扩展的 content script 在注入：下载器探测本地路径、反色插件注入 `<style>`、油猴注入 `<script>`。隐私窗口打开同一地址即可验证，或只对这些扩展关闭 `127.0.0.1` 权限。
</details>

<details>
<summary><b>装了 Dark Reader，界面颜色发灰发糊？</b></summary>

把 `127.0.0.1` 加进 Dark Reader 的排除列表。页面自带明暗双主题（右上角切换），再被反色一次会破坏 M3 角色对比度。
</details>

<details>
<summary><b>双击 static/index.html 打不开？</b></summary>

页面要读 `/api/repos`，必须走 `python3 server.py`。直接 file:// 打开时页面会给出提示，而不是抛安全错误。
</details>

<details>
<summary><b>想看界面又不想连 GitHub？</b></summary>

访问 `http://127.0.0.1:8770/?demo=1`，用内置样例数据渲染，不发任何真实请求。
</details>

## License

[MIT](LICENSE)
