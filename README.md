# 明日方舟Wiki

基于 **Next.js (App Router) + TypeScript + Tailwind CSS + Prisma + SQLite** 构建的全栈动态数据百科网站。  
站点采用数据驱动的可配置图鉴引擎架构，聚焦于《明日方舟》核心结构化数值：**干员面板与专精数据、敌方三维与抗性档案、作战关卡参数、高阶材料合成配方**。

## 最新更新

### 2026-12-10

- 从 PRTS Wiki 新增 149 篇词条，图鉴共收录 163 篇。干员、敌人、关卡、道具和模组均有对应图片。
- 首页加入交互式 3D 场景和 PRTS 分类图标。可从首页直接检索词条，或按资料板块进入图鉴。
- 已有数据库可追加新词条并补全封面。封面更新会记录在词条历史中。

[查看完整更新记录](docs/releases/release-notes.md)

---

## 一、技术栈选型

| 层级 | 技术方案 | 说明 |
| :--- | :--- | :--- |
| 全栈框架 | **Next.js 15 (App Router)** + React 19 | 服务端渲染 (SSR) + 客户端交互组件 + Route Handlers API |
| 开发语言 | **TypeScript 5** | 前后端统一强类型约束 |
| 样式体系 | **Tailwind CSS 3** + Lucide Icons | 响应式布局 + CSS 变量动态注入终端主题配色 |
| ORM 与数据库 | **Prisma 6 + SQLite** | 单文件零配置本地运行，支持一键切换至 MySQL |
| 密码与认证 | **Node.js `crypto.scrypt`** + HttpOnly Session | 安全密码加盐哈希、服务端持久化会话与 RBAC 角色鉴权 |
| Markdown 与对比 | **`react-markdown` (`remark-gfm`) + `diff`** | GFM 表格渲染、`[[双向词条内链]]` 解析与行级版本差异对比 |

---

## 二、核心功能模块

1. **数据门户与多维图鉴筛选 (`/`, `/codex`, `/search`)**
   - 门户参考 `prts.wiki` 划分五大资料板块（**干员一览 / 敌人一览 / 关卡一览 / 道具一览 / 干员模组**），提供分类入口和最近更改记录。
   - 图鉴数据库支持按 **板块分类 + 星级/数据级别 + 四维标签（职业与类型 / 位置与伤害 / 阵营势力 / 关键检索）+ 关键词** 进行 SSR 组合筛选。
   - 全站搜索同时检索词条标题、正文表格以及结构化 Infobox 属性值。

2. **结构化图鉴信息卡 (`Infobox`) 与双括号内链 (`/wiki/[slug]`)**
   - 右侧信息卡动态渲染键值结构数据（如干员部署费用、精二满级三维、敌方法术抗性、关卡理智消耗与掉率），高亮字段自动同步至列表卡片预览。
   - 正文支持 `[[词条名称]]` 语法。已存在的词条会生成站内链接。点击尚未创建的词条链接，可进入新建页面并自动填入标题。

3. **Wiki 协作编辑、版本历史对比 (`Diff`) 与无损回滚 (`/wiki/new`, `/wiki/[slug]/edit`, `/wiki/[slug]/history`)**
   - 可视化编辑器支持动态增删 Infobox 属性行、按所选分类**一键载入推荐字段模板**以及 Markdown 实时预览。
   - 每次创建、编辑与回滚均通过 `prisma.$transaction` 事务同步写入 `Revision` 历史快照表。
   - 历史页面支持任意两个版本的 **Infobox 属性变更表对比** 与 **Markdown 正文行级红绿高亮对比**，并支持一键无损回滚。

4. **用户会话认证与终端后台配置 (`/login`, `/admin`)**
   - 区分访客（只读浏览）、协作者（`EDITOR`，创建/修订数据、版本回滚、发表讨论）与管理员（`ADMIN`，全局站点配置与分类管理）。
   - 管理员可在后台实时修改站点标题、数据版本号、全站公告、5 套主题强调色，以及扩展新的数据分类与默认 Infobox 模板。

---

## 三、数据库关系模型概览

定义于 `prisma/schema.prisma`，共包含 9 张表：

- `SiteConfig`：站点全局信息与终端主题配置表
- `User` / `Session`：用户表与服务端登录会话表（1 : N）
- `Category`：数据分类字典及默认 `infoboxTemplate` 字段模板（与 `Article` 为 1 : N）
- `Tag` / `ArticleTag`：多维筛选标签与词条多对多关联表（M : N）
- `Article`：核心数据词条表（存储当前版本正文与 JSON 结构化 `infoboxData`）
- `Revision`：词条历史版本快照表（与 `Article` 为 N : 1，联合唯一键 `[articleId, revisionNumber]`）
- `Comment`：词条底部数据校对与讨论表（与 `Article`、`User` 关联）

---

## 四、本地快速启动指南

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

若根目录尚无 `.env` 文件，可直接复制模板：

```bash
cp .env.example .env
```

### 3. 初始化 SQLite 数据库并写入明日方舟种子数据

```bash
npm run db:setup
```

该命令将依次执行 `prisma generate`、`prisma db push` 与 `tsx prisma/seed.ts`，写入 14 篇演示档案及修订记录，并从本地数据文件导入 149 篇 PRTS Wiki 词条，合计 163 篇。

**已有数据库请运行 `npm run db:import-prts`。** 此命令追加词条、标签和初始修订，为网址标识与词条均匹配的旧档案补上封面并记录修订。支持重复运行。`db:setup` 和 `db:seed` 会重新初始化数据库。

### PRTS Wiki 数据

[数据快照](prisma/data/prts-2026-12-10.json)采集于 2026-12-10，包含 27 名干员、20 种敌人、20 个关卡、38 件道具和 44 件模组。数据包括干员属性与技能技力、敌人基础面板、关卡掉落及敌方编制、加工站配方和模组各阶段消耗。词条标明 PRTS Wiki 贡献者、来源条目与修订号。整理后的数据沿用 CC BY-NC-SA 4.0。 [PRTS Wiki 使用帮助](https://prts.wiki/w/PRTS:使用帮助) · [许可协议](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)

导入词条的封面以 WebP 存在 `public/images/entries`，数据快照的 `imageSource` 记录 PRTS 原图地址。游戏图片版权归上海鹰角网络科技有限公司及其关联公司所有。 [PRTS 图片版权说明](https://prts.wiki/w/MediaWiki:Copyright)

### 4. 启动开发服务器

```bash
npm run dev
```

浏览器访问 `http://localhost:3000` 即可体验。

---

## 五、预置演示账号

在登录页（`/login`）可直接点击卡片一键填入以下测试账号：

| 角色 | 用户名 | 密码 | 权限范围 |
| :--- | :--- | :--- | :--- |
| **PRTS 终端管理员** (`ADMIN`) | `admin` | `admin123` | 新建/编辑/删除词条、版本回滚、访问 `/admin` 修改站点主题与数据分类 |
| **人事部数据员** (`EDITOR`) | `curator` | `editor123` | 新建/编辑词条、维护 Infobox 数值、版本对比回滚、发表评论 |
