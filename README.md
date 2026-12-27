# Word Survivor — 英语听写闯关游戏（网站接入指南 / Team Integration Guide）

纯静态前端英语听写与打僵尸闯关游戏，**零构建依赖（HTML / CSS / Vanilla JS + 本地静态资源）**，可直接部署到任意静态目录，通过 `<iframe>` 无缝嵌入学习网站。

---

## 1. 部署文件清单（Deployable Files）

仓库中只需部署以下静态文件与目录（无需 `npm install` 或打包）：

```text
├── index.html          # 游戏入口页
├── style.css           # 游戏样式（含全屏僵尸模式 & 简洁模式）
├── script.js           # 游戏主逻辑、听写模式、新手教程、对外接口
├── survivor-engine.js  # Canvas 战斗引擎、角色换装渲染、动态海面背景
├── assets/             # 不倒翁角色部件素材（WebP）
├── audio/              # 897 个本地静态英文发音 MP3（无外网依赖 & 低延迟）
├── background/         # 5 张优化后的 JPG 场景背景
└── data/               # 内置分级词库分片（words_01.js ~ words_43.js）
```

> 注：`design example/`、`.agents/` 和未压缩原图 `background/*.png` 已在 `.gitignore` 中排除，不会进入线上部署包。

### 本地预览
```bash
python -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080/
```

---

## 2. 嵌入学习网站（Recommended `<iframe>` Embed）

推荐将本仓库部署到学习网站同域静态路径（例如 `/games/word-survivor/`），然后在页面中用 `<iframe>` 嵌入，避免主站 CSS / 键盘快捷键冲突：

```html
<iframe
  id="word-survivor-frame"
  src="/games/word-survivor/index.html?studentId=10086&studentName=Amy&hero=tumbler_eduhero"
  style="width: 100%; height: 100vh; border: 0; display: block;"
  allow="autoplay"
  allowfullscreen
></iframe>
```

**注意事项：**
- 请务必添加 `allow="autoplay"`，确保英语发音、音效和背景音乐正常播放。
- 在 iPad / iOS Safari 上，游戏内已内置首次点击/按键解锁音频机制；建议给 `<iframe>` 留足高度（推荐全屏或 `>= 680px`）。
- 传入不同的 `studentId` 后，游戏内的**最高击杀纪录（按难度分开）、历史记录、待重写错词队列**都会自动按该学生 ID 在 `localStorage` 中独立隔离。

---

## 3. 学习网站 → 游戏：传入学生资料与角色

支持 **URL 参数** 或 **`postMessage`** 两种方式（二选一，或先 URL 初始化再动态 `postMessage` 更新）。

### 方式 A：通过 URL 参数传入（最简便）

```text
/games/word-survivor/index.html?studentId=10086&studentName=Amy&hero=tumbler_farmer
```

或按部件自由拼装不倒翁角色：

```text
/games/word-survivor/index.html?studentId=10086&studentName=Amy&base=t_base_002&top=t_top_001&head=t_head_000&hat=t_hat_001
```

| 参数 | 说明 | 示例 |
| :--- | :--- | :--- |
| `studentId` | 学生唯一 ID（用于隔离存档/错词/回传成绩） | `10086` |
| `studentName` | 学生姓名 | `Amy` |
| `hero` | 内置预设角色 ID | `tumbler_eduhero` |
| `base` | 底座部件 ID（覆盖预设） | `t_base_000` |
| `top` | 上衣部件 ID（覆盖预设） | `t_top_001` |
| `head` | 头部部件 ID（覆盖预设） | `t_head_000` |
| `hat` | 帽子部件 ID（覆盖预设） | `t_hat_001` / `none` |
| `avatar` | 可选：单张自定义角色图 URL | `https://cdn.example.com/avatar.png` |

### 方式 B：通过 `postMessage` 动态传入（支持主站 CDN 自定义部件图）

```js
const frame = document.getElementById("word-survivor-frame");

frame.contentWindow.postMessage(
  {
    type: "DICTATION_SET_STUDENT",
    payload: {
      studentId: "10086",
      name: "Amy",
      heroId: "tumbler_eduhero",
      // 方式 1：使用内置部件 ID
      characterParts: {
        base: "t_base_002",
        top: "t_top_001",
        head: "t_head_000",
        hat: "t_hat_001"
      }
      // 方式 2（可选，后续扩展主站新装扮无需改游戏代码）：
      // characterParts: {
      //   baseUrl: "https://cdn.example.com/t_base_005.webp",
      //   topUrl: "https://cdn.example.com/t_top_003.webp",
      //   headUrl: "https://cdn.example.com/t_head_002.webp",
      //   hatBackUrl: "https://cdn.example.com/t_hat_004_back.webp",
      //   hatFrontUrl: "https://cdn.example.com/t_hat_004_front.webp"
      // }
      // 或直接传从后到前排序的图层数组：
      // characterParts: { layers: ["https://.../layer1.webp", "https://.../layer2.webp"] }
    }
  },
  "*" // 生产环境建议替换为游戏所在 origin
);
```

### 内置角色预设与部件 ID 对照表

**预设角色（`hero` / `heroId`）：**
- `tumbler_eduhero` — EDU HERO 不倒翁（默认：`t_base_000` + `t_top_000` + `t_head_000` + `none`）
- `tumbler_farmer` — 麦田农夫不倒翁（`t_base_001` + `t_top_001` + `t_head_000` + `t_hat_001`）
- `tumbler_melon` — 西瓜草帽不倒翁（`t_base_002` + `t_top_000` + `t_head_000` + `t_hat_001`）

**内置部件（`characterParts`）：**
- `base`：`t_base_000`（粉红底座）、`t_base_001`（活力橙底座）、`t_base_002`（西瓜底座）
- `top`：`t_top_000`（EDU HERO T恤）、`t_top_001`（牛仔背带装）
- `head`：`t_head_000`（粉蓬蓬头）
- `hat`：`none`（无帽子）、`t_hat_001`（麦穗草帽）

> 如从外部 CDN 加载自定义图片，图片服务器需开启 CORS（`Access-Control-Allow-Origin`），引擎会自动以 `crossOrigin = "anonymous"` 加载。

---

## 4. 游戏 → 学习网站：接收每局成绩与错词

每局游戏结算（通关/阵亡/简洁模式交卷）时，游戏会自动向父页面发送 `DICTATION_SESSION_COMPLETE` 消息。主站监听即可存入数据库：

```js
window.addEventListener("message", (event) => {
  // 生产环境请校验 event.origin 是否为游戏域名
  if (event.data?.type !== "DICTATION_SESSION_COMPLETE") return;

  const summary = event.data.payload;
  console.log("收到听写成绩：", summary);

  // 示例：提交到学习网站后端
  // fetch("/api/dictation/records", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(summary)
  // });
});
```

### `summary` 字段说明

```json
{
  "studentId": "10086",
  "visualMode": "game",
  "difficulty": "normal",
  "dictationMode": 1,
  "kills": 24,
  "bestKills": 24,
  "bestKillsByDifficulty": { "easy": 18, "normal": 24, "hard": 9 },
  "completedCount": 24,
  "durationSeconds": 142,
  "wave": 5,
  "score": 2850,
  "maxStreak": 11,
  "missedWords": [
    { "en": "elephant", "zh": "大象", "reason": "mistake" },
    { "en": "giraffe", "zh": "长颈鹿", "reason": "skipped" }
  ]
}
```

- `visualMode`：`"game"`（僵尸模式） | `"original"`（简洁模式）
- `difficulty`：`"easy"` | `"normal"` | `"hard"`
- `dictationMode`：`1`（译文+朗读） | `2`（纯看中文拼写） | `3`（纯听发音拼写） | `4`（听音 4 选 1）
- `missedWords[].reason`：`"mistake"`（拼错/选错） | `"skipped"`（点击跳过）

---

## 5. 同域可选 JS API（`window.DictationGame`）

若与主站部署在**同一域名**下，也可通过 `frame.contentWindow.DictationGame` 直接调用：

- `setStudentProfile(profile)` / `getStudentProfile()` — 设置或读取学生资料与角色
- `registerHero(heroDef)` / `registerCharacterPart(category, partDef)` — 运行时注册新角色或新部件
- `setVisualMode("game" | "original")` — 预设画面模式
- `setDifficulty("easy" | "normal" | "hard")` — 预设难度
- `onSessionComplete(callback)` — 直接注册 JS 结算回调
- `getHistory()` / `getRewriteQueue()` / `setRewriteQueue(words)` — 读取或同步历史记录与待重写错词
