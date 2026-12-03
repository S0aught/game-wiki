import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 正在初始化通用游戏百科 Wiki 数据库...");

  // 按外键依赖逆序清空旧数据，保证可重复执行幂等性
  await prisma.comment.deleteMany();
  await prisma.revision.deleteMany();
  await prisma.articleTag.deleteMany();
  await prisma.article.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.siteConfig.deleteMany();

  // 1. 站点「游戏壳」全局默认配置
  await prisma.siteConfig.create({
    data: {
      id: "default",
      gameName: "待命名游戏 · Project Wiki",
      wikiSubtitle: "通用可配置游戏图鉴与机制百科底座",
      gameDescription:
        "这是一个面向任意游戏品类（RPG / 动作冒险 / 策略卡牌 / 独立肉鸽）的现代全栈 Wiki 引擎。当前词条均为「标准结构占位模板」，支持动态 Infobox 信息卡、多维图鉴检索、[[双向内链]] 与多版本历史对比回滚。",
      gameVersion: "v0.1.0 模板占位版",
      genreTags: "游戏待定, 结构化图鉴, 协作修订百科",
      announcement:
        "提示：当前站点处于「具体游戏留空」演示状态。管理员登录后可在右上角【游戏壳配置】中一键修改游戏名称、主题色、公告及图鉴分类的默认 Infobox 字段模板。",
      accentTheme: "indigo",
    },
  });

  // 2. 预置演示账号（管理员 + 百科协作者）
  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@wiki.local",
      displayName: "总编管理员",
      passwordHash: hashPassword("admin123"),
      role: "ADMIN",
      bio: "负责站点游戏壳配置、图鉴分类模板制定与词条版本维护。",
      avatarColor: "#6366f1",
    },
  });

  const editor = await prisma.user.create({
    data: {
      username: "curator",
      email: "curator@wiki.local",
      displayName: "图鉴协作者",
      passwordHash: hashPassword("editor123"),
      role: "EDITOR",
      bio: "专注数值实测、Boss 机制拆解与装备词条校对。",
      avatarColor: "#10b981",
    },
  });

  // 3. 五大通用游戏百科分类及各自默认 Infobox 属性模板
  const catCharacters = await prisma.category.create({
    data: {
      slug: "characters",
      name: "角色 / 单位图鉴",
      description: "可操控角色、职业分支或核心作战单位的数值面板与技能解析",
      icon: "Users",
      sortOrder: 1,
      infoboxTemplate: JSON.stringify([
        { key: "战斗定位", defaultValue: "近战输出", highlight: true },
        { key: "所属阵营", defaultValue: "待定阵营" },
        { key: "属性体系", defaultValue: "秩序属性", highlight: true },
        { key: "上手难度", defaultValue: "★★☆☆☆" },
        { key: "基础生命值", defaultValue: "1,200 (Lv.1) → 8,450 (满级)" },
        { key: "基础攻击力", defaultValue: "145 (Lv.1) → 920 (满级)" },
        { key: "解锁/获取方式", defaultValue: "序章主线解锁" },
      ]),
    },
  });

  const catEquipment = await prisma.category.create({
    data: {
      slug: "equipment",
      name: "武器 / 装备图鉴",
      description: "武器、防具、饰品模组的基础白值、被动特效与合成掉落途径",
      icon: "Swords",
      sortOrder: 2,
      infoboxTemplate: JSON.stringify([
        { key: "装备部位", defaultValue: "主手武器", highlight: true },
        { key: "适配定位", defaultValue: "通用 / 近战" },
        { key: "基础白值", defaultValue: "攻击力 +48 ~ +360", highlight: true },
        { key: "副属性加成", defaultValue: "暴击率 +18.5%" },
        { key: "核心特效", defaultValue: "触发共鸣时提升 24% 破韧效率" },
        { key: "强化上限", defaultValue: "+10 阶" },
        { key: "获取途径", defaultValue: "工坊锻造 / 首领掉落" },
      ]),
    },
  });

  const catEnemies = await prisma.category.create({
    data: {
      slug: "enemies",
      name: "敌怪 / 首领图鉴",
      description: "精英敌怪与区域 Boss 的抗性弱点、阶段招式拆解及战利品表",
      icon: "Skull",
      sortOrder: 3,
      infoboxTemplate: JSON.stringify([
        { key: "威胁评级", defaultValue: "区域首领 (Boss)", highlight: true },
        { key: "出没区域", defaultValue: "第一区域 · 灰烬前哨站" },
        { key: "弱点属性", defaultValue: "秩序属性 / 元素共鸣", highlight: true },
        { key: "高抗性项", defaultValue: "物理抗性 40%" },
        { key: "阶段划分", defaultValue: "双阶段（50% 生命值转阶段）" },
        { key: "核心掉落物", defaultValue: "高纯度机芯、首领专属锻造图谱" },
      ]),
    },
  });

  const catWorld = await prisma.category.create({
    data: {
      slug: "world",
      name: "世界 / 地图区域",
      description: "章节关卡、据点设施、环境交互机制与全收集要素指引",
      icon: "Map",
      sortOrder: 4,
      infoboxTemplate: JSON.stringify([
        { key: "所属章节", defaultValue: "第一章 · 序幕探索", highlight: true },
        { key: "推荐等级", defaultValue: "Lv.1 ~ Lv.15", highlight: true },
        { key: "环境机制", defaultValue: "电磁尘暴（周期性降低视野）" },
        { key: "传送锚点数", defaultValue: "5 处" },
        { key: "驻守首领", defaultValue: "区域首领 · 自律机关阿尔法" },
        { key: "特产采集物", defaultValue: "星铁矿簇、旧世芯片" },
      ]),
    },
  });

  const catMechanics = await prisma.category.create({
    data: {
      slug: "mechanics",
      name: "机制 / 攻略指南",
      description: "战斗底层乘区公式、资源规划路线、开荒指南与百科编辑规范",
      icon: "Compass",
      sortOrder: 5,
      infoboxTemplate: JSON.stringify([
        { key: "系统分类", defaultValue: "核心战斗机制", highlight: true },
        { key: "适用阶段", defaultValue: "全时期通用" },
        { key: "解锁条件", defaultValue: "完成新手教学关卡" },
        { key: "关联属性", defaultValue: "破韧值 / 属性精通" },
        { key: "适用版本", defaultValue: "v0.1.0+" },
      ]),
    },
  });

  // 4. 多维筛选标签（按四个维度分组）
  const tagDefs = [
    { name: "近战输出", slug: "melee-dps", group: "战斗定位" },
    { name: "远程爆发", slug: "ranged-burst", group: "战斗定位" },
    { name: "战术支援", slug: "tactical-support", group: "战斗定位" },
    { name: "生存防护", slug: "defense-tank", group: "战斗定位" },
    { name: "秩序属性", slug: "order-affinity", group: "属性体系" },
    { name: "虚空属性", slug: "void-affinity", group: "属性体系" },
    { name: "元素共鸣", slug: "elemental-resonance", group: "属性体系" },
    { name: "物理破甲", slug: "physical-pierce", group: "属性体系" },
    { name: "主线解锁", slug: "story-unlock", group: "获取途径" },
    { name: "首领掉落", slug: "boss-drop", group: "获取途径" },
    { name: "探索收集", slug: "exploration-loot", group: "获取途径" },
    { name: "工坊锻造", slug: "workshop-craft", group: "获取途径" },
    { name: "占位模板", slug: "template-entry", group: "内容标签" },
    { name: "开荒推荐", slug: "beginner-friendly", group: "内容标签" },
    { name: "高难首领", slug: "endgame-boss", group: "内容标签" },
  ];

  const tagMap: Record<string, string> = {};
  for (const t of tagDefs) {
    const created = await prisma.tag.create({ data: t });
    tagMap[t.slug] = created.id;
  }

  // 辅助方法：创建带完整历史版本演进快照的词条
  async function seedArticleWithHistory(params: {
    slug: string;
    categoryId: string;
    authorId: string;
    isFeatured?: boolean;
    isPlaceholder?: boolean;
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
        isPlaceholder: params.isPlaceholder ?? true,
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

  // 词条 1：主角型近战单位模板（预置 3 个修订版本以供对比演示）
  const zeroArticle = await seedArticleWithHistory({
    slug: "zero-observer",
    categoryId: catCharacters.id,
    authorId: admin.id,
    isFeatured: true,
    isPlaceholder: true,
    viewCount: 342,
    tagSlugs: [
      "melee-dps",
      "order-affinity",
      "story-unlock",
      "template-entry",
      "beginner-friendly",
    ],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "初始化「角色图鉴」标准占位词条框架",
        title: "示例角色 · 零号观测者",
        subtitle: "「最初的醒觉者 · 占位主角模板」",
        summary:
          "主角型近战均衡单位模板，演示角色面板属性、技能倍率表与装备推荐的标准排版。",
        rarity: "EPIC",
        coverEmoji: "⚔️",
        infobox: [
          { key: "战斗定位", value: "近战均衡输出", highlight: true },
          { key: "所属阵营", value: "边境观测局（占位阵营）" },
          { key: "属性体系", value: "秩序属性", highlight: true },
          { key: "上手难度", value: "★★☆☆☆" },
          { key: "基础生命值", value: "1,150 → 8,100" },
          { key: "基础攻击力", value: "130 → 860" },
          { key: "解锁/获取方式", value: "序章自动加入" },
        ],
        tagNames: ["近战输出", "秩序属性", "主线解锁", "占位模板"],
        minutesAgo: 2800,
        content: `## 角色定位概述

**零号观测者**是本百科预置的「角色类词条」标准模板。确定具体游戏后，你可以将此词条替换为游戏中的核心主角或招牌职业。

在当前模板设定中，该单位擅长高速连段与稳态削韧，适合在 [[第一区域 · 灰烬前哨站]] 的前期开荒战斗中担任主力。

## 核心技能模组

| 技能槽位 | 技能名称 | 冷却/消耗 | 倍率与机制说明 |
| :--- | :--- | :--- | :--- |
| 普通攻击 | 四段式基准斩击 | 无消耗 | 造成四段总计 **240%** 攻击力的物理/秩序混合伤害 |
| 战技 (E) | 相位突刺 | 8 秒 | 向前突进并穿透目标，造成 **310%** 倍率伤害并回复 15 点能量 |
| 终结技 (Q) | 观测坍缩领域 | 80 能量 | 展开持续 10 秒的增益力场，全队暴击伤害提升 **25%** |

## 配装与养成建议

- **毕业武器槽**：优先搭配 [[制式武装 · 星轨脉冲刃]]。
- **防具推荐**：过渡期可使用 [[防具模组 · 守望者战术披风]] 提升容错率。`,
      },
      {
        editorId: editor.id,
        changeSummary: "实测满级白值上调，补充破韧机制内链与连招技巧",
        title: "示例角色 · 零号观测者",
        subtitle: "「最初的醒觉者 · 占位主角模板」",
        summary:
          "主角型近战高速破韧单位模板，演示角色面板属性、技能倍率表、连招循环与装备搭配的标准 Wiki 排版。",
        rarity: "LEGENDARY",
        coverEmoji: "⚔️",
        infobox: [
          { key: "战斗定位", value: "近战输出 / 高速破韧", highlight: true },
          { key: "所属阵营", value: "边境观测局（占位阵营）" },
          { key: "属性体系", value: "秩序属性", highlight: true },
          { key: "上手难度", value: "★★☆☆☆" },
          { key: "基础生命值", value: "1,220 (Lv.1) → 8,650 (满级)" },
          { key: "基础攻击力", value: "148 (Lv.1) → 945 (满级)" },
          { key: "专属武器", value: "制式武装 · 星轨脉冲刃" },
          { key: "解锁/获取方式", value: "序章主线自动加入" },
        ],
        tagNames: [
          "近战输出",
          "秩序属性",
          "主线解锁",
          "占位模板",
          "开荒推荐",
        ],
        minutesAgo: 960,
        content: `## 角色定位概述

**零号观测者**是本百科预置的「角色类词条」标准模板。确定具体游戏后，你可以将此词条替换为游戏中的核心主角、干员或英雄职业。

在当前模板设定中，该单位兼具优秀的机动性与削韧效率，能够高频触发 [[核心机制 · 属性共鸣与破韧系统]]，在 [[第一区域 · 灰烬前哨站]] 开荒及攻略 [[区域首领 · 自律机关阿尔法]] 时表现尤为突出。

## 核心技能模组

| 技能槽位 | 技能名称 | 冷却/消耗 | 倍率与机制说明 |
| :--- | :--- | :--- | :--- |
| 普通攻击 | 四段式基准斩击 | 无消耗 | 造成四段总计 **265%** 攻击力的秩序伤害，第四段附带高额削韧 |
| 战技 (E) | 相位突刺 | 7 秒 | 向前瞬身突进，造成 **340%** 倍率伤害；成功闪避帧释放可重置冷却 |
| 终结技 (Q) | 观测坍缩领域 | 75 能量 | 展开持续 12 秒的力场，全队暴击伤害提升 **30%** 且破韧效率提高 20% |

## 实战输出手法

1. **起手攒能**：利用「战技 (E) → 普攻四段」快速叠满首层秩序印记。
2. **首领破盾爆发**：由支援位 [[示例角色 · 战术信使艾可]] 先手挂上易伤标记，切换零号观测者开启终结技打满失衡窗口。

## 配装与养成建议

- **毕业武器槽**：优先搭配 [[制式武装 · 星轨脉冲刃]]，完美契合战技触发条件。
- **防具推荐**：开荒期推荐穿戴 [[防具模组 · 守望者战术披风]] 降低高压首领战损耗。`,
      },
      {
        editorId: admin.id,
        changeSummary: "新增突破潜能节点说明与模板替换指引",
        title: "示例角色 · 零号观测者",
        subtitle: "「最初的醒觉者 · 占位主角模板」",
        summary:
          "主角型近战高速破韧单位模板，完整展示动态 Infobox 面板、技能倍率表格、双向内链与多版本修订历史。",
        rarity: "LEGENDARY",
        coverEmoji: "⚔️",
        infobox: [
          { key: "战斗定位", value: "近战输出 / 高速破韧", highlight: true },
          { key: "所属阵营", value: "边境观测局（占位阵营）" },
          { key: "属性体系", value: "秩序属性", highlight: true },
          { key: "上手难度", value: "★★☆☆☆" },
          { key: "基础生命值", value: "1,220 (Lv.1) → 8,650 (满级)" },
          { key: "基础攻击力", value: "148 (Lv.1) → 945 (满级)" },
          { key: "专属武器", value: "制式武装 · 星轨脉冲刃" },
          { key: "解锁/获取方式", value: "序章主线自动加入" },
        ],
        tagNames: [
          "近战输出",
          "秩序属性",
          "主线解锁",
          "占位模板",
          "开荒推荐",
        ],
        minutesAgo: 180,
        content: `> **模板说明**：本词条用于演示游戏 Wiki 中「角色/干员/英雄」类词条的完整信息结构。你可以点击右上角 **【历史版本】** 对比三次修订的 Infobox 属性与正文差异。

## 角色定位概述

**零号观测者**是本百科预置的「角色类词条」标准模板。确定具体游戏后，你可以将此词条替换为游戏中的核心主角、干员或英雄职业。

在当前模板设定中，该单位兼具优秀的机动性与削韧效率，能够高频触发 [[核心机制 · 属性共鸣与破韧系统]]，在 [[第一区域 · 灰烬前哨站]] 开荒及攻略 [[区域首领 · 自律机关阿尔法]] 时表现尤为突出。

## 核心技能模组

| 技能槽位 | 技能名称 | 冷却/消耗 | 倍率与机制说明 |
| :--- | :--- | :--- | :--- |
| 普通攻击 | 四段式基准斩击 | 无消耗 | 造成四段总计 **265%** 攻击力的秩序伤害，第四段附带高额削韧 |
| 战技 (E) | 相位突刺 | 7 秒 | 向前瞬身突进，造成 **340%** 倍率伤害；极限闪避后释放可重置冷却 |
| 终结技 (Q) | 观测坍缩领域 | 75 能量 | 展开持续 12 秒的力场，全队暴击伤害提升 **30%** 且破韧效率提高 20% |

## 潜能 / 天赋节点（示例）

- **节点 I · 临界感知**：对处于失衡状态的敌人暴击率额外提升 **15%**。
- **节点 II · 余波回路**：每次触发属性共鸣，返还终结技 **10 点** 能量（冷却 5 秒）。
- **节点 III · 观测终点**：终结技持续期间，战技无视目标 **18%** 防御力。

## 实战输出手法

1. **起手攒能**：利用「战技 (E) → 普攻四段」快速叠满首层秩序印记。
2. **首领破盾爆发**：由支援位 [[示例角色 · 战术信使艾可]] 先手挂上易伤标记，切换零号观测者开启终结技打满失衡窗口。

## 配装与养成建议

- **毕业武器槽**：优先搭配 [[制式武装 · 星轨脉冲刃]]，完美契合战技触发条件。
- **防具推荐**：开荒期推荐穿戴 [[防具模组 · 守望者战术披风]] 降低高压首领战损耗。`,
      },
    ],
  });

  // 词条 2：战术支援角色模板
  await seedArticleWithHistory({
    slug: "tactical-envoy-echo",
    categoryId: catCharacters.id,
    authorId: editor.id,
    isFeatured: false,
    isPlaceholder: true,
    viewCount: 198,
    tagSlugs: [
      "tactical-support",
      "elemental-resonance",
      "story-unlock",
      "template-entry",
      "beginner-friendly",
    ],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "创建远程支援角色模板词条",
        title: "示例角色 · 战术信使艾可",
        subtitle: "「频段编织者 · 辅助角色模板」",
        summary:
          "团队增益与后台协同攻击定位的角色模板，展示辅助型角色的数据指标与配队思路。",
        rarity: "EPIC",
        coverEmoji: "📡",
        infobox: [
          { key: "战斗定位", value: "战术支援 / 后台协同", highlight: true },
          { key: "所属阵营", value: "远航通讯塔（占位阵营）" },
          { key: "属性体系", value: "元素共鸣", highlight: true },
          { key: "上手难度", value: "★☆☆☆☆" },
          { key: "基础生命值", value: "1,080 (Lv.1) → 7,600 (满级)" },
          { key: "基础攻击力", value: "118 (Lv.1) → 780 (满级)" },
          { key: "核心属性需求", value: "充能效率 / 共鸣精通" },
          { key: "解锁/获取方式", value: "完成第一章支线委托" },
        ],
        tagNames: ["战术支援", "元素共鸣", "主线解锁", "占位模板"],
        minutesAgo: 1500,
        content: `## 角色简介

**战术信使艾可**展示了辅助/增益类角色在游戏百科中的信息组织形式。其核心机制是在后台持续提供能量回复并触发 [[核心机制 · 属性共鸣与破韧系统]]。

## 技能循环要点

- 登场施放部署信标后即可切回主力输出（如 [[示例角色 · 零号观测者]]），占用前台时间极短。
- 信标每 2.5 秒对范围内敌人施加一次高频共鸣波，对 [[区域首领 · 自律机关阿尔法]] 的护盾有显著克制效果。`,
      },
      {
        editorId: admin.id,
        changeSummary: "补充队伍搭配表格与推荐词条优先级",
        title: "示例角色 · 战术信使艾可",
        subtitle: "「频段编织者 · 辅助角色模板」",
        summary:
          "团队充能增益与后台协同攻击定位的角色模板，展示辅助型角色的数据指标、词条优先级与配队思路。",
        rarity: "EPIC",
        coverEmoji: "📡",
        infobox: [
          { key: "战斗定位", value: "战术支援 / 后台协同", highlight: true },
          { key: "所属阵营", value: "远航通讯塔（占位阵营）" },
          { key: "属性体系", value: "元素共鸣", highlight: true },
          { key: "上手难度", value: "★☆☆☆☆" },
          { key: "基础生命值", value: "1,080 (Lv.1) → 7,600 (满级)" },
          { key: "基础攻击力", value: "118 (Lv.1) → 780 (满级)" },
          { key: "核心属性需求", value: "充能效率 ≥ 180%" },
          { key: "解锁/获取方式", value: "完成第一章支线委托" },
        ],
        tagNames: [
          "战术支援",
          "元素共鸣",
          "主线解锁",
          "占位模板",
          "开荒推荐",
        ],
        minutesAgo: 420,
        content: `## 角色简介

**战术信使艾可**展示了辅助/增益类角色在游戏百科中的信息组织形式。其核心价值在于低前台站场时间、稳定全队回能以及高频触发 [[核心机制 · 属性共鸣与破韧系统]]。

## 养成词条优先级

1. **充能效率**：优先堆叠至 **180%** 保证每轮循环无缝开启大招。
2. **共鸣精通**：提升全队触发连携反应时的额外固定加成。
3. **生命值百分比**：提高生存容错与护盾吸收量。

## 典型配队模板

| 队伍位置 | 推荐单位 | 职责分工 |
| :--- | :--- | :--- |
| 1号位（站场主C） | [[示例角色 · 零号观测者]] | 承接增益窗口，负责失衡期爆发输出 |
| 2号位（后台支援） | **战术信使艾可** | 后台挂属性、全队充能与易伤覆盖 |
| 3号位（自由弹性位） | 任意生存防护单位 | 提供护盾或治疗，应对高难首领环境 |`,
      },
    ],
  });

  // 词条 3：传说级武器模板
  const bladeArticle = await seedArticleWithHistory({
    slug: "starlight-pulse-blade",
    categoryId: catEquipment.id,
    authorId: admin.id,
    isFeatured: true,
    isPlaceholder: true,
    viewCount: 276,
    tagSlugs: [
      "melee-dps",
      "order-affinity",
      "workshop-craft",
      "boss-drop",
      "template-entry",
    ],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "录入传说级武器占位模板",
        title: "制式武装 · 星轨脉冲刃",
        subtitle: "高周波单手剑 · 传说级武器模板",
        summary:
          "展示武器/装备类词条的白值区间、被动词条精炼成长与锻造材料清单。",
        rarity: "LEGENDARY",
        coverEmoji: "🗡️",
        infobox: [
          { key: "装备部位", value: "主手武器 · 单手剑", highlight: true },
          { key: "适配定位", value: "近战输出" },
          { key: "基础白值", value: "攻击力 +52 ~ +410", highlight: true },
          { key: "副属性加成", value: "暴击率 +20.0%" },
          { key: "核心特效", value: "施放战技后普攻伤害提升 28%" },
          { key: "强化上限", value: "+10 阶" },
          { key: "获取途径", value: "首领图谱锻造" },
        ],
        tagNames: ["近战输出", "秩序属性", "工坊锻造", "首领掉落", "占位模板"],
        minutesAgo: 2100,
        content: `## 装备特效说明

**脉冲超载（精炼 1 ~ 5 阶）**
装备者施放战技后的 **8 秒** 内，普通攻击与重击造成的伤害提升 **28% / 35% / 42% / 49% / 56%**；若目标处于失衡状态，额外无视目标 **12%** 防御。

## 获取与锻造配方

击败 [[第一区域 · 灰烬前哨站]] 深处的 [[区域首领 · 自律机关阿尔法]] 可掉落锻造蓝图，随后在据点工坊消耗以下材料合成：

- 高纯度机芯 × 2
- 星铁矿簇 × 15
- 通用信用点 × 25,000`,
      },
      {
        editorId: editor.id,
        changeSummary: "修正满阶攻击力白值并补充适配角色评价",
        title: "制式武装 · 星轨脉冲刃",
        subtitle: "高周波单手剑 · 传说级武器模板",
        summary:
          "展示武器/装备类词条的白值区间、精炼成长曲线、适配角色与锻造材料清单。",
        rarity: "LEGENDARY",
        coverEmoji: "🗡️",
        infobox: [
          { key: "装备部位", value: "主手武器 · 单手剑", highlight: true },
          { key: "适配定位", value: "近战输出 / 战技流" },
          { key: "基础白值", value: "攻击力 +54 ~ +428", highlight: true },
          { key: "副属性加成", value: "暴击率 +22.4%" },
          { key: "核心特效", value: "施放战技后普攻增伤 28%~56%，失衡无视防御" },
          { key: "强化上限", value: "+10 阶（可精炼 5 阶）" },
          { key: "获取途径", value: "首领掉落图谱 + 工坊锻造" },
        ],
        tagNames: ["近战输出", "秩序属性", "工坊锻造", "首领掉落", "占位模板"],
        minutesAgo: 310,
        content: `## 装备特效说明

**脉冲超载（精炼 1 ~ 5 阶）**
装备者施放战技后的 **8 秒** 内，普通攻击与重击造成的伤害提升 **28% / 35% / 42% / 49% / 56%**；若目标处于 [[核心机制 · 属性共鸣与破韧系统]] 触发的失衡状态，额外无视目标 **12%** 防御力。

## 适配角色分析

- **最佳契合**：[[示例角色 · 零号观测者]] —— 高频刷新战技可全程吃满增伤覆盖。
- **次选过渡**：任意依赖暴击面板的近战单位均可作为高白值泛用武器使用。

## 获取与锻造配方

击败 [[第一区域 · 灰烬前哨站]] 关底的 [[区域首领 · 自律机关阿尔法]] 可获取「脉冲刃原型图谱」，在工坊消耗以下材料打造：

| 材料名称 | 需求数量 | 来源途径 |
| :--- | :--- | :--- |
| 高纯度机芯 | × 2 | [[区域首领 · 自律机关阿尔法]] 讨伐奖励 |
| 星铁矿簇 | × 15 | [[第一区域 · 灰烬前哨站]] 矿脉采集 |
| 通用信用点 | × 25,000 | 常规委托结算 |`,
      },
    ],
  });

  // 词条 4：过渡防具模板
  await seedArticleWithHistory({
    slug: "warden-tactical-cloak",
    categoryId: catEquipment.id,
    authorId: editor.id,
    isFeatured: false,
    isPlaceholder: true,
    viewCount: 134,
    tagSlugs: [
      "defense-tank",
      "physical-pierce",
      "exploration-loot",
      "template-entry",
      "beginner-friendly",
    ],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "添加前期探索获取的防具词条模板",
        title: "防具模组 · 守望者战术披风",
        subtitle: "轻型防护外装 · 开荒过渡防具模板",
        summary:
          "在第一区域探索宝箱即可免费获取的高性价比防具，提供稳定的伤害减免与闪避体力返还。",
        rarity: "RARE",
        coverEmoji: "🛡️",
        infobox: [
          { key: "装备部位", value: "躯干防具", highlight: true },
          { key: "适配定位", value: "全角色通用" },
          { key: "基础白值", value: "生命值 +450 / 防御力 +65", highlight: true },
          { key: "副属性加成", value: "全属性抗性 +8%" },
          { key: "核心特效", value: "极限闪避成功时回复 15 点耐力并获得短暂霸体" },
          { key: "强化上限", value: "+8 阶" },
          { key: "获取途径", value: "灰烬前哨站瞭望塔宝箱" },
        ],
        tagNames: [
          "生存防护",
          "物理破甲",
          "探索收集",
          "占位模板",
          "开荒推荐",
        ],
        minutesAgo: 1200,
        content: `## 装备定位

**守望者战术披风**是新手期极易入手的过渡防具模板。无需消耗稀有锻造素材，只需在 [[第一区域 · 灰烬前哨站]] 北侧瞭望塔顶层开启补给箱即可直接获得。

## 实战价值

在挑战 [[区域首领 · 自律机关阿尔法]] 二阶段大范围横扫攻击时，该披风提供的耐力返还能显著提升连续闪避容错率，推荐给 [[示例角色 · 零号观测者]] 过渡穿戴。`,
      },
    ],
  });

  // 词条 5：区域首领 Boss 模板
  const bossArticle = await seedArticleWithHistory({
    slug: "automaton-alpha",
    categoryId: catEnemies.id,
    authorId: admin.id,
    isFeatured: true,
    isPlaceholder: true,
    viewCount: 289,
    tagSlugs: [
      "void-affinity",
      "physical-pierce",
      "boss-drop",
      "template-entry",
      "endgame-boss",
    ],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "创建第一章关底首领机制与掉落表模板",
        title: "区域首领 · 自律机关阿尔法",
        subtitle: "旧世防卫巨像 · Boss 攻略模板",
        summary:
          "展示首领/怪物图鉴的抗性面板、双阶段招式拆解、破盾对策与掉落概率表。",
        rarity: "LEGENDARY",
        coverEmoji: "🤖",
        infobox: [
          { key: "威胁评级", value: "区域首领 (Boss)", highlight: true },
          { key: "出没区域", value: "第一区域 · 灰烬前哨站" },
          { key: "弱点属性", value: "秩序属性 / 元素共鸣", highlight: true },
          { key: "高抗性项", value: "物理抗性 40% / 虚空抗性 30%" },
          { key: "阶段划分", value: "双阶段（50% 生命值过载）" },
          { key: "核心掉落物", value: "高纯度机芯、星轨脉冲刃图谱" },
        ],
        tagNames: ["虚空属性", "物理破甲", "首领掉落", "占位模板", "高难首领"],
        minutesAgo: 1900,
        content: `## 首领背景与出没位置

镇守于 [[第一区域 · 灰烬前哨站]] 中央反应炉的巨型防卫构装体，是检验玩家是否掌握 [[核心机制 · 属性共鸣与破韧系统]] 的首个守门首领。

## 阶段招式拆解

### 第一阶段（100% ~ 50% HP）
- **重锤震地**：前摇明显，双臂蓄力发光 1.2 秒后砸地，向两侧翻滚即可规避。
- **矩阵激光扫射**：顺时针 180 度扫射，贴近首领侧后方输出最为安全。

### 第二阶段（50% HP 以下 · 过载模式）
- 首领展开充能护盾，需利用 [[示例角色 · 零号观测者]] 与 [[示例角色 · 战术信使艾可]] 的连携属性攻击在 **15 秒** 内击破护盾，否则将释放全屏高额 AOE。`,
      },
      {
        editorId: editor.id,
        changeSummary: "补充战利品掉落概率表与部位破坏机制",
        title: "区域首领 · 自律机关阿尔法",
        subtitle: "旧世防卫巨像 · Boss 攻略模板",
        summary:
          "展示首领/敌怪图鉴的抗性弱点、双阶段招式应对、部位破坏机制与战利品掉落表。",
        rarity: "LEGENDARY",
        coverEmoji: "🤖",
        infobox: [
          { key: "威胁评级", value: "区域首领 (Boss · Lv.15)", highlight: true },
          { key: "出没区域", value: "第一区域 · 灰烬前哨站（中央熔炉）" },
          { key: "弱点属性", value: "秩序属性 / 元素共鸣", highlight: true },
          { key: "高抗性项", value: "物理抗性 40% / 虚空抗性 30%" },
          { key: "可破坏部位", value: "背部散热核心（击破后瘫痪 8 秒）" },
          { key: "核心掉落物", value: "高纯度机芯、星轨脉冲刃图谱" },
        ],
        tagNames: ["虚空属性", "物理破甲", "首领掉落", "占位模板", "高难首领"],
        minutesAgo: 260,
        content: `## 首领背景与出没位置

镇守于 [[第一区域 · 灰烬前哨站]] 中央反应炉的巨型防卫构装体，是检验玩家是否掌握 [[核心机制 · 属性共鸣与破韧系统]] 的首个守门首领。

## 阶段招式与应对策略

### 第一阶段（100% ~ 50% HP）
- **重锤震地**：双臂红光闪烁 1.2 秒后砸地并扩散环形冲击波，建议触发极限闪避反击。
- **矩阵激光扫射**：顺时针 180 度横扫，绕至背部集中攻击**散热核心**可累积额外部位破坏值。

### 第二阶段（50% HP 以下 · 过载模式）
- 首领展开高额充能护盾，需利用 [[示例角色 · 零号观测者]] 与 [[示例角色 · 战术信使艾可]] 在 **15 秒** 内完成破盾，成功击破后首领陷入长达 **10 秒** 的全抗性归零虚弱态。

## 战利品掉落一览

| 掉落物品 | 稀有度 | 掉落率 | 用途说明 |
| :--- | :--- | :--- | :--- |
| 高纯度机芯 | 史诗 | 100% (1~2个) | 角色高阶突破与传说武器锻造核心素材 |
| 脉冲刃原型图谱 | 传说 | 首次必掉 / 25% | 解锁 [[制式武装 · 星轨脉冲刃]] 工坊制造 |
| 旧世加密芯片 | 稀有 | 65% | 据点商店兑换技能升级模组 |`,
      },
    ],
  });

  // 词条 6：世界地图区域模板
  await seedArticleWithHistory({
    slug: "ash-outpost-sector",
    categoryId: catWorld.id,
    authorId: admin.id,
    isFeatured: false,
    isPlaceholder: true,
    viewCount: 167,
    tagSlugs: [
      "exploration-loot",
      "story-unlock",
      "template-entry",
      "beginner-friendly",
    ],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "建立地图区域探索收集指南模板",
        title: "第一区域 · 灰烬前哨站",
        subtitle: "序章开放探索地图 · 区域收集模板",
        summary:
          "展示游戏地图/关卡词条的探索路线、宝箱点位、环境交互机关与驻守首领指引。",
        rarity: "EPIC",
        coverEmoji: "🗺️",
        infobox: [
          { key: "所属章节", value: "第一章 · 边境苏醒", highlight: true },
          { key: "推荐等级", value: "Lv.1 ~ Lv.15", highlight: true },
          { key: "环境机制", value: "电磁尘暴（未激活信标区域视野受限）" },
          { key: "传送锚点数", value: "5 处" },
          { key: "收集要素", value: "补给箱 × 12 / 录音日志 × 4" },
          { key: "驻守首领", value: "区域首领 · 自律机关阿尔法" },
        ],
        tagNames: ["探索收集", "主线解锁", "占位模板", "开荒推荐"],
        minutesAgo: 1400,
        content: `## 区域概览

**灰烬前哨站**是玩家进入游戏后接触的首个箱庭探索区域模板。地图由「废弃停机坪」「北侧瞭望塔」与「中央熔炉」三个子区块连通构成。

## 关键探索收集点

1. **北侧瞭望塔顶层**：攀爬折叠梯激活第 2 处信标后，开启金色补给箱可获得 [[防具模组 · 守望者战术披风]]。
2. **废弃工坊暗室**：接通两处导流阀可提前收集 **星铁矿簇 × 8**，用于后续锻造 [[制式武装 · 星轨脉冲刃]]。
3. **中央熔炉升降梯**：集齐两枚门禁密钥后解锁关底首领 [[区域首领 · 自律机关阿尔法]] 讨伐战。`,
      },
    ],
  });

  // 词条 7：核心战斗机制模板
  await seedArticleWithHistory({
    slug: "elemental-resonance-system",
    categoryId: catMechanics.id,
    authorId: editor.id,
    isFeatured: true,
    isPlaceholder: true,
    viewCount: 245,
    tagSlugs: [
      "elemental-resonance",
      "order-affinity",
      "template-entry",
      "beginner-friendly",
    ],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "编写底层战斗破韧与共鸣公式初稿",
        title: "核心机制 · 属性共鸣与破韧系统",
        subtitle: "底层战斗乘区与失衡机制详解",
        summary:
          "解析游戏核心战斗中的白条韧性削减规则、双属性交汇共鸣效果与伤害乘区公式。",
        rarity: "MECHANIC",
        coverEmoji: "⚡",
        infobox: [
          { key: "系统分类", value: "核心战斗底层机制", highlight: true },
          { key: "适用阶段", value: "全时期核心" },
          { key: "解锁条件", value: "默认开启" },
          { key: "核心乘区", value: "失衡易伤 150% 独立乘区", highlight: true },
          { key: "适用版本", value: "v0.1.0 模板版" },
        ],
        tagNames: ["元素共鸣", "秩序属性", "占位模板", "开荒推荐"],
        minutesAgo: 1700,
        content: `## 韧性条与失衡状态

精英敌怪与首领生命条下方均设有一条**白值韧性槽**。当角色使用战技或重击命中弱点属性时，将按技能削韧系数削减目标韧性。

当韧性归零时，敌方进入 **失衡瘫痪** 状态：
- 强制打断当前蓄力招式；
- 受到的所有最终伤害乘以 **1.5 倍** 独立易伤系数。`,
      },
      {
        editorId: admin.id,
        changeSummary: "补充双属性共鸣反应对照表与实战案例",
        title: "核心机制 · 属性共鸣与破韧系统",
        subtitle: "底层战斗乘区与失衡机制详解",
        summary:
          "解析游戏核心战斗中的韧性削减规则、双属性共鸣连携反应表与独立易伤乘区公式。",
        rarity: "MECHANIC",
        coverEmoji: "⚡",
        infobox: [
          { key: "系统分类", value: "核心战斗底层机制", highlight: true },
          { key: "适用阶段", value: "全时期核心" },
          { key: "解锁条件", value: "序章教学自动解锁" },
          { key: "核心乘区", value: "失衡易伤 150% ~ 200% 独立乘区", highlight: true },
          { key: "代表联动", value: "零号观测者 + 战术信使艾可" },
        ],
        tagNames: ["元素共鸣", "秩序属性", "占位模板", "开荒推荐"],
        minutesAgo: 210,
        content: `## 韧性条与失衡状态

精英敌怪与首领（如 [[区域首领 · 自律机关阿尔法]]）生命条下方均设有**韧性槽**。当角色使用战技、终结技或匹配弱点属性攻击时，将快速削减目标韧性。

当韧性归零时，敌方进入 **失衡瘫痪** 状态：
- 强制中断当前蓄力动作；
- 暴露弱点部位，全队对其造成的最终伤害享受 **150%** 基础独立易伤乘区。

## 属性共鸣对照表（占位示例）

| 先手附着 | 后手触发 | 共鸣反应名称 | 实战效果说明 |
| :--- | :--- | :--- | :--- |
| 秩序属性 | 元素共鸣 | **谐振坍缩** | 立即削减目标 25% 剩余韧性上限，并返还全队 8 点能量 |
| 虚空属性 | 物理破甲 | **裂隙侵蚀** | 持续 10 秒降低目标 25% 物理与全属性防御力 |
| 秩序属性 | 虚空属性 | **湮灭冲击** | 造成一次基于角色等级与精通倍率的范围真实伤害 |

## 典型应用阵容

使用 [[示例角色 · 战术信使艾可]] 后台持续施加「元素共鸣」底色，再由佩戴 [[制式武装 · 星轨脉冲刃]] 的 [[示例角色 · 零号观测者]] 前台高频触发**谐振坍缩**，是目前模板示例中最标准的速破盾体系。`,
      },
    ],
  });

  // 词条 8：站点替换指南（含未创建词条红链示例）
  await seedArticleWithHistory({
    slug: "how-to-customize-game-wiki",
    categoryId: catMechanics.id,
    authorId: admin.id,
    isFeatured: true,
    isPlaceholder: false,
    viewCount: 412,
    tagSlugs: ["beginner-friendly"],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "发布通用游戏百科自定义配置与编辑语法指南",
        title: "站点指南 · 如何替换为具体游戏百科",
        subtitle: "三步将留空底座切换为任意游戏的专属 Wiki",
        summary:
          "介绍如何通过后台游戏壳配置、自定义图鉴分类 Infobox 模板以及 [[双向内链]] 语法快速搭建任意游戏百科。",
        rarity: "MECHANIC",
        coverEmoji: "🛠️",
        infobox: [
          { key: "文档性质", value: "站点配置与协作手册", highlight: true },
          { key: "所需权限", value: "管理员 (ADMIN) / 编辑者 (EDITOR)" },
          { key: "默认管理员", value: "admin / admin123", highlight: true },
          { key: "默认协作者", value: "curator / editor123" },
          { key: "支持语法", value: "GFM Markdown + [[词条内链]]" },
        ],
        tagNames: ["开荒推荐"],
        minutesAgo: 90,
        content: `## 为什么采用「具体游戏先留空」架构？

本系统将**游戏外壳信息**、**图鉴分类字典**与**结构化信息卡（Infobox）字段模板**全部纳入数据库动态驱动，无需改动前端组件即可适配：

- **角色收集 / 二次元 RPG**：干员、光锥/武器、圣遗物/驱动盘、深渊首领
- **魂系 / 动作角色扮演**：武器战技、法术祷告、Boss 弱点表、地图篝火收集
- **肉鸽 / 卡牌构筑 (Roguelike)**：卡牌图鉴、遗物道具、事件选项、流派套路
- **生存建造 / 沙盒模拟**：合成配方表、生物群系、科技树建筑、作物产率

## 三步切换为你的目标游戏

1. **修改游戏壳全局配置**：使用管理员账号（\`admin\` / \`admin123\`）登录，进入顶部导航的 **【游戏壳配置】**，一键修改游戏名称、版本号、主题配色（5 套主题色实时切换）与全站公告。
2. **定制分类与 Infobox 默认字段**：在后台为每个图鉴分类定义专属推荐属性（如将装备字段改为「法力消耗」「冷却缩减」），新建词条时可一键载入模板字段。
3. **清理或替换占位词条**：后台支持一键批量清理带有「占位模板」标记的演示词条，保留你正式编写的游戏内容。

## Wiki 特色编辑语法演示

在正文中输入双括号语法即可自动生成词条内链：

- **已存在的词条内链（高亮可跳转）**：例如 [[示例角色 · 零号观测者]] 或 [[制式武装 · 星轨脉冲刃]]。
- **尚未创建的词条红链（点击直接创建）**：例如 [[待补充词条 · 隐藏首领欧米茄]] —— 点击该虚线链接会自动跳转至新建词条页并预填标题！`,
      },
    ],
  });

  // 5. 预置词条讨论评论
  await prisma.comment.createMany({
    data: [
      {
        articleId: zeroArticle.id,
        authorId: editor.id,
        content:
          "已核对 v0.1.0 模板面板数据，零号观测者在携带「星轨脉冲刃」时的四段普攻削韧值非常可观，可以点击右上角【历史版本】查看我补充的满级白值对比。",
      },
      {
        articleId: bladeArticle.id,
        authorId: admin.id,
        content:
          "后续确定具体游戏后，可以把锻造配方表格直接替换成对应游戏的合成树素材。",
      },
      {
        articleId: bossArticle.id,
        authorId: editor.id,
        content:
          "补充了背部散热核心的部位破坏提示，实测双人共鸣队可以在一轮过载护盾内直接打进瘫痪！",
      },
    ],
  });

  console.log(
    "✅ 种子数据写入完成！共创建 2 位演示用户、5 个图鉴分类、15 个多维标签与 8 篇多版本词条。"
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
