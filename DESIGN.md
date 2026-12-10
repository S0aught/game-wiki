# IMMERSIVE DIGITAL ART — 设计规范

明日方舟 Wiki 前端视觉语言。参考 Lusion 等创意数字艺术工作室的网页与平面设计：雾紫白画布、深空墨蓝 3D 交互舞台、钴蓝强调色、大圆角容器、胶囊按钮与大段落式排印。

## 1. 色彩系统

| Token | 值 | 用途 |
| --- | --- | --- |
| `canvas` | `#eef0f7` | 雾紫白全局画布 |
| `surface` | `#ffffff` | 卡片 / 面板 / 浮层 |
| `subtle` | `#e4e6f0` | 次级填充 / 胶囊底色 |
| `hairline` | `#dcdfeb` | 柔和发丝分隔线 |
| `ink` / `ink-secondary` / `ink-muted` | `#0e1020` / `#4d5168` / `#8f93a8` | 深墨蓝主字色与层级 |
| `cobalt` (`DEFAULT` / `500`) | `#1f35ff` | 钴蓝主强调色（光晕、交互悬停、激活态） |
| `stage` | `#0b0d17` | 深空墨蓝舞台（3D Hero、精选卡片舞台、CTA 展板） |

## 2. 字体排印

- `font-sans`（默认）：`Manrope Variable` + `PingFang SC`
- `font-mono`：`JetBrains Mono Variable`（数据编号、版本号、代码片段）
- `.text-statement`：中大号段落宣言标题（`font-weight: 500`, `tracking: -0.035em`, `leading: 1.08`）
- 计数采用上标形式 `<sup>(06)</sup>` 搭配 `tabular-nums`。

## 3. 几何与动效

- **大圆角**：舞台 `rounded-[28px]`，卡片与面板 `rounded-3xl`，胶囊按钮与标签 `rounded-full`。
- **卡片交互**：悬停时深空舞台圆角柔化增大（`rounded-[28px] → rounded-[40px]`）、背景光晕放大、主体立绘微幅缩放，右下角弹出钴蓝圆形箭头按钮。
- **缓动曲线**：`ease-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`) 搭配 500ms–1200ms 丝滑过渡。
- **实时 3D 舞台**：`HeroScene.tsx` 基于 Three.js + `RoomEnvironment` 渲染一簇钴蓝 / 瓷白 / 曜黑中空十字构件，支持向心引力、碰撞分离与鼠标排斥交互。

## 4. 组件类（`globals.css`）

- `btn-primary`：墨蓝底白字胶囊按钮，悬停转为钴蓝
- `btn-accent`：钴蓝底白字胶囊按钮，带光晕投影
- `btn-ghost`：半透明白底磨砂胶囊按钮
- `btn-icon`：圆形图标按钮
- `pill-dot`：胶囊尾部 4px 装饰圆点
- `tag-chip`：胶囊标签
- `field`：圆角输入框（聚焦亮白 + 钴蓝描边）
- `panel`：`rounded-3xl bg-surface shadow-card`
- `eyebrow`：带钴蓝圆点的眉标
- React 组件：`<HeroScene />`、`<SectionHeading />`、`<ArticleCard />`、`<InfoboxCard />`
