import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 正在初始化《明日方舟 · 罗德岛数据图鉴》数据库...");

  // 按外键依赖逆序清空旧数据
  await prisma.comment.deleteMany();
  await prisma.revision.deleteMany();
  await prisma.articleTag.deleteMany();
  await prisma.article.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.siteConfig.deleteMany();

  // 1. 站点全局配置（明日方舟 PRTS 终端数据风格）
  await prisma.siteConfig.create({
    data: {
      id: "default",
      gameName: "明日方舟 · 罗德岛数据图鉴",
      wikiSubtitle: "干员面板 · 敌方档案 · 作战关卡数据库",
      gameDescription:
        "聚焦《明日方舟》核心结构化数值的图鉴数据库，完整收录干员各阶段属性面板与技能专精参数、敌方单位抗性三维档案、主线作战关卡参数及高阶材料合成掉落表。",
      gameVersion: "PRTS 终端数据 v2.4",
      genreTags: "干员数据, 敌人档案, 关卡参数, 材料配方",
      announcement:
        "PRTS 数据库提示：当前收录干员满级信赖/模组面板、敌方三维抗性评级（S~E）及主线关卡理智掉率数据。协作者可通过【历史版本】对比数值修订记录。",
      accentTheme: "neutral",
    },
  });

  // 2. 预置演示账号
  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@prts.local",
      displayName: "PRTS 终端管理员",
      passwordHash: hashPassword("admin123"),
      role: "ADMIN",
      bio: "负责罗德岛终端数据库结构维护、分类字段模板制定与版本校对。",
      avatarColor: "#06b6d4",
    },
  });

  const editor = await prisma.user.create({
    data: {
      username: "curator",
      email: "curator@prts.local",
      displayName: "人事部数据员",
      passwordHash: hashPassword("editor123"),
      role: "EDITOR",
      bio: "负责干员专精倍率核查、敌方抗性拆包校对与关卡掉落样本录入。",
      avatarColor: "#f59e0b",
    },
  });

  // 3. 四大《明日方舟》纯数据图鉴分类及各自默认 Infobox 字段模板
  const catOperators = await prisma.category.create({
    data: {
      slug: "operators",
      name: "干员数据",
      description: "干员职业分支、精英化面板白值、信赖加成、天赋潜能与技能专精数值",
      icon: "Users",
      sortOrder: 1,
      infoboxTemplate: JSON.stringify([
        { key: "职业 / 分支", defaultValue: "近卫 · 领主", highlight: true },
        { key: "所属势力", defaultValue: "罗德岛" },
        { key: "部署位 / 标签", defaultValue: "近战位 · 输出" },
        { key: "部署费用", defaultValue: "18 → 20 (精英二)", highlight: true },
        { key: "再部署 / 阻挡数", defaultValue: "70s / 阻挡 2" },
        { key: "攻击间隔", defaultValue: "1.3s" },
        { key: "精二满级生命", defaultValue: "2560" },
        { key: "精二满级攻击", defaultValue: "713 (+50 信赖)" },
        { key: "精二满级防御", defaultValue: "397 (+45 信赖)" },
        { key: "法术抗性", defaultValue: "10" },
      ]),
    },
  });

  const catEnemies = await prisma.category.create({
    data: {
      slug: "enemies",
      name: "敌人数据",
      description: "敌方作战单位编号、耐久/攻击/防御/法抗三维数值、重量等级与特性参数",
      icon: "Skull",
      sortOrder: 2,
      infoboxTemplate: JSON.stringify([
        { key: "敌人编号 / 级别", defaultValue: "R6 · 领袖", highlight: true },
        { key: "所属势力 / 种族", defaultValue: "整合运动 / 萨卡兹" },
        { key: "攻击方式", defaultValue: "近战物理", highlight: true },
        { key: "耐久 (生命值)", defaultValue: "45000 (S)" },
        { key: "攻击力", defaultValue: "1600 (S)" },
        { key: "防御力", defaultValue: "500 (基础) / 2100 (光环)" },
        { key: "法术抗性", defaultValue: "45 (基础) / 90 (光环)" },
        { key: "攻击间隔 / 移速", defaultValue: "4.0s / 0.5" },
        { key: "重量 / 目标扣除", defaultValue: "7 级 / 扣除 2 生命" },
      ]),
    },
  });

  const catStages = await prisma.category.create({
    data: {
      slug: "stages",
      name: "关卡数据",
      description: "主线与活动作战关卡理智消耗、部署上限、初始费用、敌方总数及掉落概率表",
      icon: "Map",
      sortOrder: 3,
      infoboxTemplate: JSON.stringify([
        { key: "关卡编号", defaultValue: "1-7", highlight: true },
        { key: "所属章节", defaultValue: "第一章 · 黑暗时代·下" },
        { key: "推荐平均等级", defaultValue: "普通 Lv.12" },
        { key: "理智消耗", defaultValue: "6 理智", highlight: true },
        { key: "部署上限 / 目标生命", defaultValue: "8 人 / 3 点生命" },
        { key: "初始费用 / 上限", defaultValue: "10 / 99" },
        { key: "敌方单位总数", defaultValue: "57" },
        { key: "核心常规掉落", defaultValue: "固源岩 (固定掉落)" },
      ]),
    },
  });

  const catMaterials = await prisma.category.create({
    data: {
      slug: "materials",
      name: "材料与模组数据",
      description: "精英化与专精养成材料的物品编号、加工站合成配方、心情消耗及需求干员",
      icon: "Layers",
      sortOrder: 4,
      infoboxTemplate: JSON.stringify([
        { key: "物品分类", defaultValue: "5级养成材料", highlight: true },
        { key: "物品档案编号", defaultValue: "MTL-SL-DS" },
        { key: "主要用途", defaultValue: "六星精二 / 技能专精三", highlight: true },
        { key: "加工站配方", defaultValue: "三水锰矿×1 + 五水研磨石×1 + RMA70-24×1" },
        { key: "合成龙门币消耗", defaultValue: "400 龙门币" },
        { key: "基建心情消耗", defaultValue: "8 点心情" },
      ]),
    },
  });

  // 4. 多维筛选标签（按明日方舟数据维度分组）
  const tagDefs = [
    // 维度一：职业与档案类别
    { name: "近卫干员", slug: "class-guard", group: "档案类别" },
    { name: "术师干员", slug: "class-caster", group: "档案类别" },
    { name: "先锋干员", slug: "class-vanguard", group: "档案类别" },
    { name: "领袖敌人", slug: "enemy-boss", group: "档案类别" },
    { name: "精英敌人", slug: "enemy-elite", group: "档案类别" },
    { name: "主线关卡", slug: "mainline-stage", group: "档案类别" },
    // 维度二：位置与伤害类型
    { name: "近战位", slug: "pos-melee", group: "位置与伤害" },
    { name: "高台位", slug: "pos-ranged", group: "位置与伤害" },
    { name: "物理伤害", slug: "dmg-physical", group: "位置与伤害" },
    { name: "法术伤害", slug: "dmg-arts", group: "位置与伤害" },
    // 维度三：所属阵营/势力
    { name: "罗德岛", slug: "faction-rhodes", group: "所属势力" },
    { name: "喀兰贸易", slug: "faction-karlan", group: "所属势力" },
    { name: "莱茵生命", slug: "faction-rhine", group: "所属势力" },
    { name: "整合运动", slug: "faction-reunion", group: "所属势力" },
    // 维度四：数据检索标签
    { name: "反隐数据", slug: "trait-anti-stealth", group: "数据特性" },
    { name: "费用回复", slug: "trait-dp-recovery", group: "数据特性" },
    { name: "高双抗", slug: "trait-high-res", group: "数据特性" },
    { name: "固源岩系", slug: "drop-orirock", group: "数据特性" },
  ];

  const tagMap: Record<string, string> = {};
  for (const t of tagDefs) {
    const created = await prisma.tag.create({ data: t });
    tagMap[t.slug] = created.id;
  }

  // 辅助函数：写入词条及其历史修订版本快照
  async function seedArticleWithHistory(params: {
    slug: string;
    categoryId: string;
    authorId: string;
    isFeatured?: boolean;
    viewCount: number;
    tagSlugs: string[];
    revisions: Array<{
      editorId: string;
      changeSummary: string;
      isRollback?: boolean;
      title: string;
      subtitle: string;
      summary: string;
      rarity: string;
      coverEmoji: string;
      infobox: Array<{ key: string; value: string; highlight?: boolean }>;
      content: string;
      tagNames: string[];
      minutesAgo: number;
    }>;
  }) {
    const latest = params.revisions[params.revisions.length - 1];
    const firstTime = new Date(
      Date.now() - params.revisions[0].minutesAgo * 60 * 1000
    );
    const latestTime = new Date(Date.now() - latest.minutesAgo * 60 * 1000);

    const article = await prisma.article.create({
      data: {
        slug: params.slug,
        title: latest.title,
        subtitle: latest.subtitle,
        summary: latest.summary,
        content: latest.content,
        rarity: latest.rarity,
        coverEmoji: latest.coverEmoji,
        infoboxData: JSON.stringify(latest.infobox),
        status: "PUBLISHED",
        isFeatured: Boolean(params.isFeatured),
        isPlaceholder: false,
        viewCount: params.viewCount,
        currentRevNum: params.revisions.length,
        categoryId: params.categoryId,
        authorId: params.authorId,
        createdAt: firstTime,
        updatedAt: latestTime,
        tags: {
          create: params.tagSlugs.map((slug) => ({
            tagId: tagMap[slug],
          })),
        },
      },
    });

    for (let i = 0; i < params.revisions.length; i++) {
      const rev = params.revisions[i];
      await prisma.revision.create({
        data: {
          articleId: article.id,
          revisionNumber: i + 1,
          title: rev.title,
          subtitle: rev.subtitle,
          summary: rev.summary,
          content: rev.content,
          rarity: rev.rarity,
          coverEmoji: rev.coverEmoji,
          infoboxData: JSON.stringify(rev.infobox),
          tagsSnapshot: JSON.stringify(rev.tagNames),
          changeSummary: rev.changeSummary,
          isRollback: Boolean(rev.isRollback),
          editorId: rev.editorId,
          createdAt: new Date(Date.now() - rev.minutesAgo * 60 * 1000),
        },
      });
    }

    return article;
  }

  // 1. 干员数据：银灰（预置 3 个历史版本用于演示版本对比与回滚）
  const silverAsh = await seedArticleWithHistory({
    slug: "silverash",
    categoryId: catOperators.id,
    authorId: admin.id,
    isFeatured: true,
    viewCount: 628,
    tagSlugs: [
      "class-guard",
      "pos-melee",
      "dmg-physical",
      "faction-karlan",
      "trait-anti-stealth",
    ],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "录入银灰精二满级基础面板与三技能数值",
        title: "银灰",
        subtitle: "SilverAsh · 六星近卫（领主分支）",
        summary:
          "喀兰贸易董事长，六星近卫·领主分支干员。收录各精英阶段面板属性、天赋反隐参数与技能专精倍率。",
        rarity: "LEGENDARY",
        coverEmoji: "🦅",
        infobox: [
          { key: "职业 / 分支", value: "近卫 · 领主", highlight: true },
          { key: "干员编号", value: "JC01 · 喀兰贸易" },
          { key: "部署位 / 标签", value: "近战位 · 输出 / 支援" },
          { key: "部署费用", value: "18 → 20 (精英二)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 阻挡 2" },
          { key: "攻击间隔", value: "1.3s" },
          { key: "精二满级生命", value: "2560" },
          { key: "精二满级攻击", value: "713" },
          { key: "精二满级防御", value: "397" },
          { key: "法术抗性", value: "10" },
        ],
        tagNames: ["近卫干员", "近战位", "物理伤害", "喀兰贸易"],
        minutesAgo: 2600,
        content: `## 分支特性

可以进行远程攻击，但此时攻击力降低至 **80%**。

## 各阶段基础属性面板

| 属性项目 | 初始 (Lv.1) | 初始满级 (Lv.50) | 精英一满级 (Lv.80) | 精英二满级 (Lv.90) |
| :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 1106 | 1480 | 1922 | **2560** |
| 攻击力 | 297 | 425 | 556 | **713** |
| 防御力 | 189 | 263 | 334 | **397** |
| 法术抗性 | 5 | 5 | 10 | **10** |

## 技能专精数值（核心技能：真银斩）

| 技能等级 | 初始技力 | 技力消耗 | 持续时间 | 技能效果参数 |
| :--- | :--- | :--- | :--- | :--- |
| 等级 7 | 65 | 90 | 24 秒 | 防御力 -70%，攻击力 **+155%**，攻击范围扩大，同时攻击至多 **5** 个目标 |
| 专精一 | 68 | 90 | 26 秒 | 防御力 -70%，攻击力 **+170%**，同时攻击至多 **5** 个目标 |
| 专精二 | 71 | 90 | 28 秒 | 防御力 -70%，攻击力 **+185%**，同时攻击至多 **5** 个目标 |
| 专精三 | 75 | 90 | 30 秒 | 防御力 -70%，攻击力 **+200%**，同时攻击至多 **6** 个目标 |`,
      },
      {
        editorId: editor.id,
        changeSummary: "补充 100% 信赖加成面板、双天赋数值及精英化材料表",
        title: "银灰",
        subtitle: "SilverAsh · 六星近卫（领主分支）",
        summary:
          "喀兰贸易董事长，六星近卫·领主分支干员。收录各阶段白值与满信赖面板、天赋参数、专精倍率及精英化材料需求。",
        rarity: "LEGENDARY",
        coverEmoji: "🦅",
        infobox: [
          { key: "职业 / 分支", value: "近卫 · 领主", highlight: true },
          { key: "干员编号", value: "JC01 · 喀兰贸易" },
          { key: "部署位 / 标签", value: "近战位 · 输出 / 支援" },
          { key: "部署费用", value: "18 → 20 (满潜 18)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 阻挡 2" },
          { key: "攻击间隔", value: "1.3s" },
          { key: "精二满级生命", value: "2560" },
          { key: "精二满级攻击", value: "713 (+50 信赖 = 763)" },
          { key: "精二满级防御", value: "397 (+45 信赖 = 442)" },
          { key: "法术抗性", value: "10" },
        ],
        tagNames: ["近卫干员", "近战位", "物理伤害", "喀兰贸易", "反隐数据"],
        minutesAgo: 1100,
        content: `## 分支特性

可以进行远程攻击，但此时攻击力降低至 **80%**。

## 各阶段基础属性面板

| 属性项目 | 初始 (Lv.1) | 初始满级 (Lv.50) | 精英一满级 (Lv.80) | 精英二满级 (Lv.90) | 满信赖加成 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 1106 | 1480 | 1922 | **2560** | +0 |
| 攻击力 | 297 | 425 | 556 | **713** | **+50** |
| 防御力 | 189 | 263 | 334 | **397** | **+45** |
| 法术抗性 | 5 | 5 | 10 | **10** | +0 |

## 天赋数据

- **第一天赋 · 领袖**（精英二 / 潜能 5）：攻击力 **+10% (+12%)**，编入队伍时所有干员的再部署时间 **-10% (-12%)**。
- **第二天赋 · 鹰眼视觉**（精英二解锁）：攻击范围内敌人的**隐匿效果失效**。

## 技能专精数值（三技能：真银斩 · 自动回复/手动触发）

| 技能等级 | 初始技力 | 技力消耗 | 持续时间 | 技能效果参数 |
| :--- | :--- | :--- | :--- | :--- |
| 等级 7 | 65 | 90 | 24 秒 | 防御力 -70%，攻击力 **+155%**，同时攻击至多 **5** 个目标（视作近战攻击） |
| 专精一 | 68 | 90 | 26 秒 | 防御力 -70%，攻击力 **+170%**，同时攻击至多 **5** 个目标 |
| 专精二 | 71 | 90 | 28 秒 | 防御力 -70%，攻击力 **+185%**，同时攻击至多 **5** 个目标 |
| 专精三 | 75 | 90 | 30 秒 | 防御力 -70%，攻击力 **+200%**，同时攻击至多 **6** 个目标 |

## 精英化与专精材料消耗

- **精英化阶段二**：龙门币 × 180,000、近卫双芯片 × 4、[[D32钢]] × 4、提纯源岩 × 6
- **三技能专精三**：技巧概要·卷3 × 15、[[D32钢]] × 6、白马醇 × 5`,
      },
      {
        editorId: admin.id,
        changeSummary: "新增 X 模组「雪境猎手徽记」三级白值与特性强化数据",
        title: "银灰",
        subtitle: "SilverAsh · 六星近卫（领主分支）",
        summary:
          "喀兰贸易董事长，六星近卫·领主分支干员。完整收录各阶段属性面板、双天赋、三技能全等级参数、X模组数值及高阶材料消耗。",
        rarity: "LEGENDARY",
        coverEmoji: "🦅",
        infobox: [
          { key: "职业 / 分支", value: "近卫 · 领主", highlight: true },
          { key: "干员编号", value: "JC01 · 喀兰贸易" },
          { key: "部署位 / 标签", value: "近战位 · 输出 / 支援" },
          { key: "部署费用", value: "18 → 20 (满潜 18)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 阻挡 2" },
          { key: "攻击间隔", value: "1.3s" },
          { key: "精二满级生命", value: "2560 (+230 模组)" },
          { key: "精二满级攻击", value: "713 (+50 信赖 / +65 模组)" },
          { key: "精二满级防御", value: "397 (+45 信赖)" },
          { key: "法术抗性", value: "10" },
        ],
        tagNames: ["近卫干员", "近战位", "物理伤害", "喀兰贸易", "反隐数据"],
        minutesAgo: 180,
        content: `> **数据版本说明**：包含精英二 Lv.90 满信赖数据及 **LOR-X 模组（Stage 3）** 面板加成。点击右上角【历史版本】可对比三次数据修订差异。

## 分支特性与模组更新

- **基础分支特性**：可以进行远程攻击，但此时攻击力降低至 **80%**。
- **LOR-X 模组「雪境猎手徽记」Stage 1~3**：
  - 基础属性提升（Stage 3）：生命上限 **+230**，攻击力 **+65**；
  - 特性更新：远程攻击不再降低攻击力（保持 **100%**），且攻击被阻挡的敌人时攻击力提升至 **110%**；
  - 天赋强化（Stage 3）：攻击力 **+13% (+15%)**，全队再部署时间 **-12% (-14%)**，周围四格友方干员再部署时间额外 **-5%**。

## 各阶段基础属性面板

| 属性项目 | 初始 (Lv.1) | 初始满级 (Lv.50) | 精英一满级 (Lv.80) | 精英二满级 (Lv.90) | 满信赖加成 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 1106 | 1480 | 1922 | **2560** | +0 |
| 攻击力 | 297 | 425 | 556 | **713** | **+50** |
| 防御力 | 189 | 263 | 334 | **397** | **+45** |
| 法术抗性 | 5 | 5 | 10 | **10** | +0 |

## 天赋数据

- **第一天赋 · 领袖**（精英二 / 潜能 5）：攻击力 **+10% (+12%)**，编入队伍时所有干员的再部署时间 **-10% (-12%)**。
- **第二天赋 · 鹰眼视觉**（精英二解锁）：攻击范围内敌人的**隐匿效果失效**。

## 全技能满级/专精三参数

| 技能槽 | 技能名称 | 回复/触发 | 初始/消耗/持续 | 专精三 (Rank 10) 数值参数 |
| :--- | :--- | :--- | :--- | :--- |
| 一技能 | 强力击·γ型 | 攻击回复 / 自动 | 0 / 3 / 瞬发 | 下次攻击的攻击力提高至 **290%** |
| 二技能 | 雪境生存法则 | 自动回复 / 手动 | 0 / 4 / 切换态 | 攻击范围缩小，防御力 **+100%**，每秒恢复最大生命的 **6.0%** |
| 三技能 | **真银斩** | 自动回复 / 手动 | 75 / 90 / 30s | 防御力 -70%，攻击力 **+200%**，同时攻击至多 **6** 个目标 |

## 高阶养成材料需求

- **精英化阶段二**：龙门币 × 180,000、近卫双芯片 × 4、[[D32钢]] × 4、提纯源岩 × 6
- **三技能（真银斩）专精三**：技巧概要·卷3 × 15、[[D32钢]] × 6、白马醇 × 5`,
      },
    ],
  });

  // 2. 干员数据：艾雅法拉
  await seedArticleWithHistory({
    slug: "eyjafjalla",
    categoryId: catOperators.id,
    authorId: editor.id,
    isFeatured: true,
    viewCount: 514,
    tagSlugs: [
      "class-caster",
      "pos-ranged",
      "dmg-arts",
      "faction-rhodes",
    ],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入艾雅法拉各阶段属性白值与点燃/火山倍率",
        title: "艾雅法拉",
        subtitle: "Eyjafjalla · 六星术师（中坚术师分支）",
        summary:
          "莱塔尼亚火山学者，六星中坚术师干员。收录满级法术攻击面板、术师全局攻击光环天赋及点燃/火山专精数据。",
        rarity: "LEGENDARY",
        coverEmoji: "🌋",
        infobox: [
          { key: "职业 / 分支", value: "术师 · 中坚术师", highlight: true },
          { key: "干员编号", value: "LM04 · 罗德岛 / 莱塔尼亚" },
          { key: "部署位 / 标签", value: "远程位（高台） · 输出 / 削弱" },
          { key: "部署费用", value: "19 → 21 (满潜 19)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 阻挡 1" },
          { key: "攻击间隔", value: "1.6s" },
          { key: "精二满级生命", value: "1743" },
          { key: "精二满级攻击", value: "645 (+90 信赖 = 735)" },
          { key: "精二满级防御", value: "122" },
          { key: "法术抗性", value: "20" },
        ],
        tagNames: ["术师干员", "高台位", "法术伤害", "罗德岛"],
        minutesAgo: 1800,
        content: `## 分支特性

攻击造成**法术伤害**。

## 各阶段基础属性面板

| 属性项目 | 初始 (Lv.1) | 初始满级 (Lv.50) | 精英一满级 (Lv.80) | 精英二满级 (Lv.90) | 满信赖加成 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 732 | 1046 | 1345 | **1743** | +0 |
| 攻击力 | 292 | 412 | 535 | **645** | **+90** |
| 防御力 | 46 | 77 | 106 | **122** | +0 |
| 法术抗性 | 10 | 10 | 15 | **20** | +0 |`,
      },
      {
        editorId: admin.id,
        changeSummary: "补全双天赋参数与二技能「点燃」、三技能「火山」专精数据表",
        title: "艾雅法拉",
        subtitle: "Eyjafjalla · 六星术师（中坚术师分支）",
        summary:
          "莱塔尼亚火山学者，六星中坚术师干员。收录满级法术攻击面板、术师全局攻击光环天赋及点燃/火山专精数据。",
        rarity: "LEGENDARY",
        coverEmoji: "🌋",
        infobox: [
          { key: "职业 / 分支", value: "术师 · 中坚术师", highlight: true },
          { key: "干员编号", value: "LM04 · 罗德岛 / 莱塔尼亚" },
          { key: "部署位 / 标签", value: "远程位（高台） · 输出 / 削弱" },
          { key: "部署费用", value: "19 → 21 (满潜 19)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 阻挡 1" },
          { key: "攻击间隔", value: "1.6s" },
          { key: "精二满级生命", value: "1743" },
          { key: "精二满级攻击", value: "645 (+90 信赖 = 735)" },
          { key: "精二满级防御", value: "122" },
          { key: "法术抗性", value: "20" },
        ],
        tagNames: ["术师干员", "高台位", "法术伤害", "罗德岛"],
        minutesAgo: 350,
        content: `## 分支特性

攻击造成**法术伤害**。面对高物理防御、低法抗单位（如 [[粉碎攻坚手]]）具有极高有效 DPS。

## 各阶段基础属性面板

| 属性项目 | 初始 (Lv.1) | 初始满级 (Lv.50) | 精英一满级 (Lv.80) | 精英二满级 (Lv.90) | 满信赖加成 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 732 | 1046 | 1345 | **1743** | +0 |
| 攻击力 | 292 | 412 | 535 | **645** | **+90** |
| 防御力 | 46 | 77 | 106 | **122** | +0 |
| 法术抗性 | 10 | 10 | 15 | **20** | +0 |

## 天赋参数

- **第一天赋 · 炎息**（精英二 / 潜能 5）：在场时，所有【术师】干员的攻击力 **+14% (+16%)**。
- **第二天赋 · 乱火**（精英二解锁）：部署后立即随机获得 **7 ~ 15** 点技力（潜能 3 提升为 **9 ~ 17** 点）。

## 核心技能专精三 (Rank 10) 数据

| 技能名称 | 初始/消耗/持续 | 充能层数 | 专精三详细数值 |
| :--- | :--- | :--- | :--- |
| **点燃** (二技能) | 0 / 5 / 瞬发 | 3 层充能 | 下次攻击造成相当于攻击力 **370%** 的法术伤害，主目标周围敌人受到一半伤害，且主目标法术抗性 **-25%**（持续 6 秒） |
| **火山** (三技能) | 55 / 80 / 15s | 单次释放 | 攻击力 **+130%**，攻击范围扩大，攻击间隔大幅缩短（**-1.1s**，实际间隔 **0.5s**），同时攻击至多 **6** 个随机目标 |`,
      },
    ],
  });

  // 3. 干员数据：桃金娘
  await seedArticleWithHistory({
    slug: "myrtle",
    categoryId: catOperators.id,
    authorId: editor.id,
    isFeatured: false,
    viewCount: 410,
    tagSlugs: [
      "class-vanguard",
      "pos-melee",
      "dmg-physical",
      "faction-rhodes",
      "trait-dp-recovery",
    ],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "创建四星执旗手干员「桃金娘」基础面板与回费效率表",
        title: "桃金娘",
        subtitle: "Myrtle · 四星先锋（执旗手分支）",
        summary:
          "四星执旗手分支代表干员。收录精英二 Lv.70 属性面板、先锋全局生命恢复天赋及一/二技能部署费用回复效率数据。",
        rarity: "RARE",
        coverEmoji: "🏳️",
        infobox: [
          { key: "职业 / 分支", value: "先锋 · 执旗手", highlight: true },
          { key: "干员编号", value: "RCX2 · 罗德岛" },
          { key: "部署位 / 标签", value: "近战位 · 费用回复 / 治疗" },
          { key: "部署费用", value: "8 → 10 (满潜 8)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 阻挡 1" },
          { key: "攻击间隔", value: "1.3s" },
          { key: "精二满级生命", value: "1565" },
          { key: "精二满级攻击", value: "520 (+55 信赖)" },
          { key: "精二满级防御", value: "305 (+25 信赖)" },
          { key: "法术抗性", value: "0" },
        ],
        tagNames: ["先锋干员", "近战位", "物理伤害", "罗德岛", "费用回复"],
        minutesAgo: 950,
        content: `## 分支特性

技能发动期间**阻挡数变为 0**。

## 各阶段基础属性面板

| 属性项目 | 初始 (Lv.1) | 精英一满级 (Lv.60) | 精英二满级 (Lv.70) | 满信赖加成 |
| :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 699 | 1221 | **1565** | +0 |
| 攻击力 | 219 | 417 | **520** | **+55** |
| 防御力 | 137 | 253 | **305** | **+25** |
| 法术抗性 | 0 | 0 | **0** | +0 |

## 天赋与技能回费效率数据

- **第一天赋 · 浮光跃金**（精英二 / 潜能 5）：在场时，所有【先锋】干员每秒回复 **25 (28)** 点生命值。

| 技能名称 | 等级 | 初始技力 | 技力消耗 | 持续时间 | 总回复费用 | 等效回费速率 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 支援号令·β型 (一技能) | 等级 7 | 9 | 24 | 8 秒 | 14 点 | 0.438 DP/s |
| **支援号令·β型** (一技能) | **专精三** | **13** | **22** | **8 秒** | **14 点** | **0.467 DP/s** |
| **治愈之翼** (二技能) | **专精三** | **12** | **24** | **16 秒** | **16 点** | 0.400 DP/s（每秒治疗周围一名友方 50% 攻击力生命） |`,
      },
    ],
  });

  // 4. 敌人数据：爱国者
  const patriot = await seedArticleWithHistory({
    slug: "patriot",
    categoryId: catEnemies.id,
    authorId: admin.id,
    isFeatured: true,
    viewCount: 589,
    tagSlugs: [
      "enemy-boss",
      "pos-melee",
      "dmg-physical",
      "faction-reunion",
      "trait-high-res",
    ],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "建立敌方领袖「爱国者」基础三维与双阶段姿态参数表",
        title: "爱国者",
        subtitle: "R6 · 整合运动领袖敌方单位（温迪戈）",
        summary:
          "主线第七章关底领袖敌人（编号 R6）。收录基础三维属性、行军姿态（90法抗/2100防御）与毁灭姿态详细数值。",
        rarity: "LEGENDARY",
        coverEmoji: "🛡️",
        infobox: [
          { key: "敌人编号 / 级别", value: "R6 · 领袖 (BOSS)", highlight: true },
          { key: "所属势力 / 种族", value: "整合运动 / 萨卡兹（温迪戈）" },
          { key: "攻击方式", value: "近战物理（一阶段四连击）", highlight: true },
          { key: "耐久 (生命值)", value: "45,000 (评级 S)" },
          { key: "基础攻击力", value: "1,600 (评级 S)" },
          { key: "基础防御力", value: "500（行军姿态总计 2,100）" },
          { key: "基础法术抗性", value: "45（行军姿态总计 90）" },
          { key: "攻击间隔 / 移速", value: "4.0s / 0.5" },
          { key: "重量 / 目标扣除", value: "7 级 / 扣除 2 点目标生命" },
        ],
        tagNames: ["领袖敌人", "近战位", "物理伤害", "整合运动", "高双抗"],
        minutesAgo: 1600,
        content: `## 基础三维与抗性面板

登场关卡：[[7-18 爱国者之死]]。免疫**眩晕、睡眠、冻结**异常状态。

| 状态阶段 | 生命上限 | 攻击力 | 防御力 | 法术抗性 | 攻击间隔 | 移动速度 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **第一阶段（行军姿态）** | 45,000 | 1,600 (×4连击) | **2,100** (基础500+1600) | **90** (基础45+45) | 4.0 秒 | 0.5 |
| **第二阶段（毁灭姿态）** | 45,000 | **1,920** (+20%) | **500** | **45** | 2.8 秒 | 0.6 |`,
      },
      {
        editorId: editor.id,
        changeSummary: "补充远程投矛倍率、复活读条时间与突袭关卡生命加成数据",
        title: "爱国者",
        subtitle: "R6 · 整合运动领袖敌方单位（温迪戈）",
        summary:
          "主线第七章关底领袖敌人（编号 R6）。完整收录行军姿态与毁灭姿态三维抗性、四连击/投矛伤害系数及突袭属性增幅。",
        rarity: "LEGENDARY",
        coverEmoji: "🛡️",
        infobox: [
          { key: "敌人编号 / 级别", value: "R6 · 领袖 (BOSS)", highlight: true },
          { key: "所属势力 / 种族", value: "整合运动 / 萨卡兹（温迪戈）" },
          { key: "攻击方式", value: "近战物理 + 二阶段远程投矛", highlight: true },
          { key: "耐久 (生命值)", value: "45,000（突袭 58,500）" },
          { key: "基础攻击力", value: "1,600（二阶段 1,920）" },
          { key: "防御力", value: "一阶段 2,100 → 二阶段 500" },
          { key: "法术抗性", value: "一阶段 90 → 二阶段 45" },
          { key: "攻击间隔 / 移速", value: "4.0s (二阶段 2.8s) / 0.5" },
          { key: "重量 / 目标扣除", value: "7 级 / 扣除 2 点目标生命" },
        ],
        tagNames: ["领袖敌人", "近战位", "物理伤害", "整合运动", "高双抗"],
        minutesAgo: 280,
        content: `## 基础三维与阶段姿态对比

主要登场关卡：[[7-18 爱国者之死]]。完全免疫**晕眩、睡眠、冻结、浮空**。

| 状态阶段 | 生命上限 | 攻击力 | 防御力 | 法术抗性 | 攻击间隔 | 移动速度 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **第一阶段 · 行军姿态** | 45,000 | 1,600 | **2,100** (基础500+1600) | **90** (基础45+45) | 4.0 秒 | 0.50 |
| **第二阶段 · 毁灭姿态** | 45,000 | **1,920** | **500** | **45** | 2.8 秒 | 0.60 |
| **7-18 突袭附加（HP+30%）** | **58,500** | 同上 | 同上 | 同上 | 同上 | 同上 |

## 阶段技能与特殊能力参数

1. **行军姿态（第一阶段）**：
   - 自身防御力 **+1600**，法术抗性 **+45**；
   - 普通攻击变为连续 **4 次** 攻击力 100% 的物理斩击（单轮理论总伤 6,400）；
   - 光环：全场所有敌方单位攻击力 **+10%**，防御力 **+200**。
2. **转阶段复苏**：
   - 首次生命归零时进入持续 **30 秒** 的复苏读条，期间每秒对半径 **1.7 格** 内我方单位造成 **300 点真实伤害**。
3. **毁灭姿态（第二阶段）**：
   - 失去行军姿态的额外双抗加成，攻击力提升至 **120% (1,920)**；
   - **投掷长矛**（冷却 15 秒）：锁定距离最远的高台我方单位，造成相当于攻击力 **145% (2,784)** 的物理伤害。`,
      },
    ],
  });

  // 5. 敌人数据：粉碎攻坚手
  await seedArticleWithHistory({
    slug: "crusher",
    categoryId: catEnemies.id,
    authorId: editor.id,
    isFeatured: false,
    viewCount: 235,
    tagSlugs: [
      "enemy-elite",
      "pos-melee",
      "dmg-physical",
      "faction-reunion",
    ],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入精英敌方单位「粉碎攻坚手」三维与眩晕计数参数",
        title: "粉碎攻坚手",
        subtitle: "SD · 整合运动重装近战精英敌人",
        summary:
          "高护甲低法抗精英敌方单位（编号 SD），防御力高达 1000 且法术抗性为 0，每第 3 次攻击造成 3.5 秒晕眩。",
        rarity: "EPIC",
        coverEmoji: "🔨",
        infobox: [
          { key: "敌人编号 / 级别", value: "SD · 精英", highlight: true },
          { key: "所属势力 / 种族", value: "整合运动 / 常规" },
          { key: "攻击方式", value: "近战物理（附带计数晕眩）", highlight: true },
          { key: "耐久 (生命值)", value: "10,000 (评级 A)" },
          { key: "攻击力", value: "1,000 (评级 A)" },
          { key: "防御力", value: "1,000 (评级 A)" },
          { key: "法术抗性", value: "0 (评级 E)" },
          { key: "攻击间隔 / 移速", value: "3.8s / 0.65" },
          { key: "重量 / 目标扣除", value: "4 级 / 扣除 1 点目标生命" },
        ],
        tagNames: ["精英敌人", "近战位", "物理伤害", "整合运动"],
        minutesAgo: 860,
        content: `## 敌方三维属性与抗性表

| 档案编号 | 级别 | 耐久 | 攻击力 | 防御力 | 法术抗性 | 攻击间隔 | 移速 | 重量 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SD** | 精英 | **10,000** | **1,000** | **1,000** | **0** | 3.8 秒 | 0.65 | 4 |

## 异常抗性与特殊能力参数

- **特殊机制（震荡重锤）**：每次攻击积攒 1 层计数；**第 3 次攻击**命中我方单位时清空计数，并使目标陷入 **晕眩 3.5 秒**（晕眩期间阻挡数归零）。
- **抗性特征**：物理防御极高（1000），但法术抗性为 **0**，受到 [[艾雅法拉]] 等术师干员的法术伤害无任何减免。`,
      },
    ],
  });

  // 6. 敌人数据：源石虫
  await seedArticleWithHistory({
    slug: "originium-slug",
    categoryId: catEnemies.id,
    authorId: editor.id,
    isFeatured: false,
    viewCount: 192,
    tagSlugs: ["pos-melee", "dmg-physical"],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入基础敌方单位「源石虫 (B1)」标准三维数据",
        title: "源石虫",
        subtitle: "B1 · 基础野生感染生物档案",
        summary:
          "泰拉最常见的基础感染生物（编号 B1），双抗均为 0，重量等级 0，大量分布于第一章等前期主线关卡。",
        rarity: "COMMON",
        coverEmoji: "🐞",
        infobox: [
          { key: "敌人编号 / 级别", value: "B1 · 普通", highlight: true },
          { key: "所属势力 / 种族", value: "无阵营 / 感染生物" },
          { key: "攻击方式", value: "近战物理", highlight: true },
          { key: "耐久 (生命值)", value: "550 (评级 D)" },
          { key: "攻击力", value: "130 (评级 D)" },
          { key: "防御力", value: "0 (评级 E)" },
          { key: "法术抗性", value: "0 (评级 E)" },
          { key: "攻击间隔 / 移速", value: "1.7s / 1.0" },
          { key: "重量 / 目标扣除", value: "0 级 / 扣除 1 点目标生命" },
        ],
        tagNames: ["近战位", "物理伤害"],
        minutesAgo: 780,
        content: `## 敌方三维属性表

| 档案编号 | 名称 | 耐久 | 攻击力 | 防御力 | 法术抗性 | 攻击间隔 | 移动速度 | 重量 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **B1** | 源石虫 | **550** | **130** | **0** | **0** | 1.7 秒 | 1.0 | 0 |
| **B2**（亚种对照） | 源石虫·α | **1,050** | **180** | **0** | **0** | 1.7 秒 | 1.0 | 0 |

## 出没关卡记录

- [[1-7 暴君]]（该关卡共计刷新 **28 只** 源石虫与 12 只源石虫·α）`,
      },
    ],
  });

  // 7. 关卡数据：1-7 暴君
  const stage17 = await seedArticleWithHistory({
    slug: "stage-1-7",
    categoryId: catStages.id,
    authorId: admin.id,
    isFeatured: true,
    viewCount: 742,
    tagSlugs: ["mainline-stage", "drop-orirock"],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "录入主线关卡 1-7 基础场地参数与敌方构成",
        title: "1-7 暴君",
        subtitle: "第一章 黑暗时代·下 · 主线作战关卡数据",
        summary:
          "主线第一章核心资源关卡，理智消耗仅 6 点，固定掉落固源岩（1~2 个），收录关卡场地参数、敌方列表与掉落样本。",
        rarity: "MECHANIC",
        coverEmoji: "🪨",
        infobox: [
          { key: "关卡编号", value: "1-7", highlight: true },
          { key: "所属章节", value: "第一章 · 黑暗时代·下" },
          { key: "推荐平均等级", value: "普通 Lv.12" },
          { key: "理智消耗", value: "6 理智（失败返还 5）", highlight: true },
          { key: "部署上限 / 目标生命", value: "8 人 / 3 点（突袭 1 点）" },
          { key: "初始费用 / 上限", value: "10 / 99" },
          { key: "敌方单位总数", value: "57" },
          { key: "常规固定掉落", value: "固源岩 × 1~2" },
        ],
        tagNames: ["主线关卡", "固源岩系"],
        minutesAgo: 2000,
        content: `## 关卡基础参数

- **解锁条件**：3星通关主线 1-6 灾难
- **场景预置装置**：震撼装置 × 2（手动触发后晕眩范围内敌方单位）
- **突袭附加条件**：我方防御点可承受的敌方数量变为 **1**`,
      },
      {
        editorId: editor.id,
        changeSummary: "补充企鹅物流掉落统计概率表与敌方波次数量明细",
        title: "1-7 暴君",
        subtitle: "第一章 黑暗时代·下 · 主线作战关卡数据",
        summary:
          "主线第一章核心资源关卡，理智消耗仅 6 点，固定掉落固源岩（单件期望 4.82 理智）。完整收录场地参数、敌方构成与材料掉率表。",
        rarity: "MECHANIC",
        coverEmoji: "🪨",
        infobox: [
          { key: "关卡编号", value: "1-7", highlight: true },
          { key: "所属章节", value: "第一章 · 黑暗时代·下" },
          { key: "推荐平均等级", value: "普通 Lv.12" },
          { key: "理智消耗", value: "6 理智（单件固源岩 ≈ 4.82 理智）", highlight: true },
          { key: "部署上限 / 目标生命", value: "8 人 / 3 点（突袭 1 点）" },
          { key: "初始费用 / 上限", value: "10 / 99" },
          { key: "敌方单位总数", value: "57" },
          { key: "常规固定掉落", value: "固源岩 × 1~2 (掉率 124.5%)" },
        ],
        tagNames: ["主线关卡", "固源岩系"],
        minutesAgo: 210,
        content: `## 关卡场地与突袭参数

| 参数项 | 普通作战 | 突袭作战 |
| :--- | :--- | :--- |
| 理智消耗 | 6 | 6 |
| 目标生命点 | 3 | **1**（突袭条件：防御点生命变为 1） |
| 初始部署费用 / 上限 | 10 / 99 | 10 / 99 |
| 部署人数上限 | 8 | 8 |
| 场景装置 | 震撼装置 × 2（消耗 5 费用引爆眩晕） | 震撼装置 × 2 |

## 敌方出没单位明细（总计 57）

| 敌方单位 | 编号 | 级别 | 数量 | 关键属性备注 |
| :--- | :--- | :--- | :--- | :--- |
| [[源石虫]] | B1 | 普通 | **28** | 生命 550 / 双抗 0 |
| 源石虫·α | B2 | 普通 | **12** | 生命 1050 / 双抗 0 |
| 士兵 | S1 | 普通 | **10** | 生命 1650 / 防御 100 |
| 暴徒 | K1 | 普通 | **6** | 生命 1500 / 攻击 260 |
| 萨卡兹大剑手 | W1 | 精英 | **1** | 生命 10000 / 攻击 600 / 法抗 20 |

## 材料掉落率统计表

| 掉落材料 | 掉落类别 | 综合掉落率 | 单件期望理智 |
| :--- | :--- | :--- | :--- |
| **固源岩** | 常规固定（1~2个） | **124.5%** | **4.82 理智** |
| 基础作战记录 | 常规额外 | 24.8% | 24.19 理智 |
| 酯原料 | 常规小概率 | 10.2% | 58.82 理智 |
| 代糖 / 破损装置 / 源岩 | 常规次要掉落 | 4.5% ~ 8.1% | — |`,
      },
    ],
  });

  // 8. 关卡数据：7-18 爱国者之死
  await seedArticleWithHistory({
    slug: "stage-7-18",
    categoryId: catStages.id,
    authorId: admin.id,
    isFeatured: true,
    viewCount: 495,
    tagSlugs: ["mainline-stage", "enemy-boss"],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "录入第七章关底 7-18 场地参数与首领波次数据",
        title: "7-18 爱国者之死",
        subtitle: "第七章 苦难摇篮 · 关底首领关卡数据",
        summary:
          "第七章关底首领作战关卡，驻守领袖为「爱国者」。收录关卡初始费用、战术地雷参数、突袭生命加成及全新装置掉率。",
        rarity: "MECHANIC",
        coverEmoji: "🗺️",
        infobox: [
          { key: "关卡编号", value: "7-18", highlight: true },
          { key: "所属章节", value: "第七章 · 苦难摇篮" },
          { key: "推荐平均等级", value: "精英二 Lv.20" },
          { key: "理智消耗", value: "21 理智", highlight: true },
          { key: "部署上限 / 目标生命", value: "8 人 / 3 点生命" },
          { key: "初始费用 / 上限", value: "20 / 99" },
          { key: "敌方单位总数", value: "44（含领袖：爱国者）" },
          { key: "核心常规掉落", value: "全新装置（罕见）/ 固源岩组" },
        ],
        tagNames: ["主线关卡", "领袖敌人"],
        minutesAgo: 520,
        content: `## 关卡基础与突袭参数

| 参数项 | 普通作战 | 突袭作战 |
| :--- | :--- | :--- |
| 理智消耗 | 21 | 21 |
| 初始费用 / 费用上限 | 20 / 99 | 20 / 99 |
| 部署人数上限 | 8 | 8 |
| 预置战术道具 | **干扰地雷 × 3**（部署费用 5，造成 2500 真实伤害并使目标受到伤害 +50% 持续 10s） | 干扰地雷 × 3 |
| 突袭附加条件 | — | [[爱国者]] 的生命值提升至 **130%（58,500）** |

## 核心敌方单位构成（总计 44）

| 敌方单位 | 编号 | 级别 | 数量 | 核心三维数据 |
| :--- | :--- | :--- | :--- | :--- |
| [[爱国者]] | R6 | 领袖 | **1** | 生命 45,000 / 一阶段防御 2,100 & 法抗 90 |
| 游击队盾卫 | — | 精英 | **5** | 生命 15,000 / 防御 1,200 / 法抗 30（嘲讽周围远程攻击） |
| 游击队传令兵 | — | 普通 | **8** | 生命 6,500 / 在场令敌方全体攻防提升 |
| 萨卡兹狙击手 / 战士 | — | 普通 | **30** | 常规萨卡兹作战编制 |

## 常规掉落概率表

| 掉落物品 | 稀有度 | 掉落率 |
| :--- | :--- | :--- |
| **全新装置** | 3级蓝色材料 | **23.8%** |
| 固源岩组 | 3级蓝色材料 | 18.2% |
| 装置 | 2级绿色材料 | 31.5% |`,
      },
    ],
  });

  // 9. 材料数据：D32钢（包含一个未创建的红链 [[双极纳米片]] 方便演示点击红链直接创建新材料数据！）
  await seedArticleWithHistory({
    slug: "d32-steel",
    categoryId: catMaterials.id,
    authorId: editor.id,
    isFeatured: true,
    viewCount: 368,
    tagSlugs: ["faction-rhodes"],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入五级材料「D32钢」加工站配方与六星干员需求统计",
        title: "D32钢",
        subtitle: "MTL-SL-DS · 五级精英化与技能专精合成材料",
        summary:
          "五级高阶金属合成材料（编号 MTL-SL-DS），无法由常规关卡直接掉落，需通过加工站由三水锰矿、五水研磨石与 RMA70-24 合成。",
        rarity: "LEGENDARY",
        coverEmoji: "🔩",
        infobox: [
          { key: "物品分类", value: "5级养成材料（金色）", highlight: true },
          { key: "物品档案编号", value: "MTL-SL-DS" },
          { key: "主要用途", value: "六星干员精二 / 技能专精三", highlight: true },
          { key: "加工站配方", value: "三水锰矿×1 + 五水研磨石×1 + RMA70-24×1" },
          { key: "合成龙门币消耗", value: "400 龙门币" },
          { key: "基建心情消耗", value: "8 点心情" },
          { key: "关卡直接掉落", value: "无常规掉落（仅加工站合成/活动兑换）" },
        ],
        tagNames: ["罗德岛"],
        minutesAgo: 410,
        content: `## 加工站合成配方表

| 产出物品 | 子材料 1 | 子材料 2 | 子材料 3 | 龙门币消耗 | 心情消耗 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **D32钢 × 1** | 三水锰矿 × 1 | 五水研磨石 × 1 | RMA70-24 × 1 | 400 | 8 点 |

> 同级五级养成材料还包括 [[双极纳米片]] 与聚合剂（点击虚线红链可直接新建对应五级材料数据词条）。

## 部分需求干员消耗统计

| 干员名称 | 消耗阶段 / 项目 | 需求数量 |
| :--- | :--- | :--- |
| [[银灰]] | 精英化阶段二 | **× 4** |
| [[银灰]] | 三技能「真银斩」专精等级三 | **× 6** |
| 风笛 / 陈 / 棘刺 | 精英化阶段二 | **× 4** |`,
      },
    ],
  });

  // 5. 预置数据校对讨论记录
  await prisma.comment.createMany({
    data: [
      {
        articleId: silverAsh.id,
        authorId: editor.id,
        content:
          "已补充银灰 LOR-X 三级模组（雪境猎手徽记）的 +230 生命与 +65 攻击白值，可在【历史版本】中对比 v2 与 v3 的面板变化。",
      },
      {
        articleId: patriot.id,
        authorId: admin.id,
        content:
          "已核对 7-18 突袭条件下爱国者的生命倍率（45000 × 1.3 = 58500），一阶段法术抗性确认为 45+45=90。",
      },
      {
        articleId: stage17.id,
        authorId: editor.id,
        content:
          "更新了 1-7 固源岩大样本统计掉率（124.5%，折合单件约 4.82 理智），方便与后续章节关卡对比理智效率。",
      },
    ],
  });

  console.log(
    "✅ 《明日方舟 · 罗德岛数据图鉴》种子数据写入完成！共创建 2 位用户、4 个数据分类、18 个多维标签与 9 篇干员/敌人/关卡/材料数据词条。"
  );
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
