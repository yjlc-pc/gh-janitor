# gh-janitor · 仓库清理台

把一堆吃灰的 GitHub 仓库摊开在一屏里，勾选、批量归档 / 转私有 / 删除。
界面按 **Material Design 3** 实现（单一 seed 生成 light + dark 双 scheme）。

![M3](https://img.shields.io/badge/Material%20Design-3-8C3A26)

## 快速开始

```bash
npm install                      # 只为生成配色和截图，跑服务本身不需要
export GITHUB_TOKEN=ghp_xxx      # 需要 repo 权限（删除仓库还需要 delete_repo）
python3 server.py                # http://127.0.0.1:8770
```

需要用别的账号的仓库时：`export GITHUB_OWNER=some-user`（默认取 token 的登录名）。

## 安全设计

- **只监听 `127.0.0.1`**，token 只存在于服务端进程，浏览器拿不到。
- **演练模式默认开启**：所有按钮只记录意图，不调用 GitHub 写接口；顶栏开关切到「真实执行」才生效。
- 删除必须手动输入 `DELETE` 才可确认，且对话框逐个列出仓库名。
- `POST` 要求 `X-Janitor: 1` 头并校验 `Origin`，避免其他站点跨站调用。
- 归档（archive）在 GitHub 上可逆；删除不可逆。

## 分类规则

| 分类 | 判定 |
|---|---|
| 空壳 | 0 次提交（GitHub 对空仓库返回 409） |
| 已归档 | `archived: true` |
| 活跃 | 30 天内有推送 |
| 停摆 | 30–180 天没动 |
| 久弃 | 超过 180 天没动 |

## 文件

| 文件 | 作用 |
|---|---|
| `server.py` | 标准库 HTTP 服务：`GET /api/repos`、`POST /api/action`、`POST /api/refresh` |
| `gen_tokens.js` | 由 seed 生成 `static/tokens.css`（M3 颜色角色，light + dark 双套） |
| `static/index.html` | 页面骨架 + SVG 图标 sprite |
| `static/styles.css` | M3 组件样式（type scale / 形状 / 状态层 / 响应式断点） |
| `static/app.js` | 渲染、选择、批量操作、确认对话框 |
| `shot.js` | puppeteer 交互截图（验收用） |
| `test-interaction.js` | 复选框 / 卡片点击的回归测试 |

## 换配色

```bash
node gen_tokens.js '#00696D'   # 换任意 seed，重新生成 light/dark 全套角色
```

生成文件之外的地方不允许出现字面量颜色值——样式只写 `var(--md-sys-color-*)`。

## 常见问题

**控制台出现「不可以加载或者链接至 file:///」或一堆 CSP 报错？**
不是页面问题，是浏览器扩展的 content script 在注入（下载器探测本地路径、反色插件注入 `<style>`、油猴注入 `<script>`）。用隐私窗口打开同一地址即可验证；也可以只对这些扩展关闭 `127.0.0.1` 的权限。

**装了 Dark Reader？** 请把 `127.0.0.1` 加进排除列表。页面自带明暗双主题（右上角切换），再被反色一次会破坏 M3 角色对比度。

**直接双击 `static/index.html` 打开？** 会提示需要后端服务——这个页面要读 `/api/repos`，必须走 `python3 server.py`。

## 许可

MIT
