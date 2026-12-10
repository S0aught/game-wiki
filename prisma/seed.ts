import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { importPrtsSnapshot } from "./import-prts";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 正在写入 PRTS 风格《明日方舟》代表性数据档案...");

  await prisma.comment.deleteMany();
  await prisma.revision.deleteMany();
  await prisma.articleTag.deleteMany();
  await prisma.article.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.siteConfig.deleteMany();

  // 1. 站点配置（参考 prts.wiki 首页定位与简约白色浅色主题）
  await prisma.siteConfig.create({
    data: {
      id: "default",
      gameName: "明日方舟Wiki",
      wikiSubtitle: "玩家共同构筑的明日方舟数据资料库",
      gameDescription:
        "参考 prts.wiki 结构整理的《明日方舟》数据图鉴，涵盖干员一览、敌人一览、关卡一览、道具一览与干员模组五大资料模块，聚焦面板属性、抗性评级、关卡参数与合成掉率。",
      gameVersion: "PRTS 终端数据库",
      genreTags: "干员一览, 敌人一览, 关卡一览, 道具一览, 干员模组",
      announcement:
        "欢迎来到 PRTS 罗德岛终端资料库 —— 支持按分类、稀有度与多维标签检索档案数据，并可通过【历史版本】对比数值修订记录。",
      accentTheme: "neutral",
    },
  });

  // 2. 预置账号
  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@prts.local",
      displayName: "PRTS 终端管理员",
      passwordHash: hashPassword("admin123"),
      role: "ADMIN",
      bio: "负责 PRTS 数据库结构维护、板块字段定义与档案版本审核。",
      avatarColor: "#18181b",
    },
  });

  const editor = await prisma.user.create({
    data: {
      username: "curator",
      email: "curator@prts.local",
      displayName: "人事部数据员",
      passwordHash: hashPassword("editor123"),
      role: "EDITOR",
      bio: "负责干员满级面板、敌方抗性评级与关卡企鹅物流掉率核对。",
      avatarColor: "#0891b2",
    },
  });

  // 3. 对照 prts.wiki 的五大核心数据板块
  const catOperators = await prisma.category.create({
    data: {
      slug: "operators",
      name: "干员一览",
      description: "干员基础档案、精英化满级属性面板、信赖加成、天赋潜能与技能专精数值",
      icon: "Users",
      sortOrder: 1,
      infoboxTemplate: JSON.stringify([
        { key: "职业 / 分支", defaultValue: "近卫 / 领主", highlight: true },
        { key: "英文代号", defaultValue: "SilverAsh" },
        { key: "阵营 / 出身", defaultValue: "喀兰贸易 / 谢拉格" },
        { key: "位置 / 标签", defaultValue: "近战位 · 输出 / 支援" },
        { key: "部署费用", defaultValue: "18 → 20", highlight: true },
        { key: "再部署 / 阻挡数", defaultValue: "70s / 2" },
        { key: "攻击间隔", defaultValue: "1.3s" },
        { key: "精二满级生命", defaultValue: "2560" },
        { key: "精二满级攻击", defaultValue: "713 (+50)" },
        { key: "精二满级防御 / 法抗", defaultValue: "397 (+45) / 10" },
      ]),
    },
  });

  const catEnemies = await prisma.category.create({
    data: {
      slug: "enemies",
      name: "敌人一览",
      description: "敌方作战单位编号、地位级别、种族、攻击方式与耐久/攻防/法抗评级（SS~E）",
      icon: "Skull",
      sortOrder: 2,
      infoboxTemplate: JSON.stringify([
        { key: "敌人编号 / 地位", defaultValue: "R6 · 领袖", highlight: true },
        { key: "种类 (种族)", defaultValue: "萨卡兹" },
        { key: "攻击方式", defaultValue: "近战", highlight: true },
        { key: "耐久评级 / 数值", defaultValue: "S (45000)" },
        { key: "攻击力评级 / 数值", defaultValue: "S (1600)" },
        { key: "防御力评级 / 数值", defaultValue: "A (500)" },
        { key: "法术抗性评级 / 数值", defaultValue: "A (45)" },
        { key: "攻击间隔 / 移速", defaultValue: "4.0s / 0.5" },
        { key: "重量等级 / 目标价值", defaultValue: "7 / 2" },
      ]),
    },
  });

  const catStages = await prisma.category.create({
    data: {
      slug: "stages",
      name: "关卡一览",
      description: "主题曲与物资筹备关卡理智消耗、推荐等级、敌方波次编制、三星与突袭条件及掉率",
      icon: "Map",
      sortOrder: 3,
      infoboxTemplate: JSON.stringify([
        { key: "作战编号", defaultValue: "1-7", highlight: true },
        { key: "行动名称", defaultValue: "暴君" },
        { key: "所属主题", defaultValue: "主题曲 EP01 · 黑暗时代·下" },
        { key: "推荐平均等级", defaultValue: "Lv.12" },
        { key: "理智消耗", defaultValue: "6", highlight: true },
        { key: "部署上限 / 目标生命", defaultValue: "8 / 3" },
        { key: "初始费用 / 上限", defaultValue: "10 / 99" },
        { key: "敌方总数", defaultValue: "57" },
      ]),
    },
  });

  const catItems = await prisma.category.create({
    data: {
      slug: "items",
      name: "道具一览",
      description: "精英化与专精养成物资的分类等级、加工站合成配方、常规掉落关卡及干员消耗统计",
      icon: "Database",
      sortOrder: 4,
      infoboxTemplate: JSON.stringify([
        { key: "道具分类", defaultValue: "养成材料 (T5 罕见)", highlight: true },
        { key: "主要用途", defaultValue: "高级精英化与技能专精", highlight: true },
        { key: "加工站配方", defaultValue: "三水锰矿×1 + 五水研磨石×1 + RMA70-24×1" },
        { key: "合成龙门币 / 心情", defaultValue: "400 龙门币 / 8 心情" },
        { key: "常规获取途径", defaultValue: "加工站合成 / 活动商店兑换" },
      ]),
    },
  });

  const catModules = await prisma.category.create({
    data: {
      slug: "modules",
      name: "干员模组",
      description: "职业分支专属模组编号、解锁任务条件、Stage 1~3 属性加成、特性更新与天赋强化",
      icon: "Compass",
      sortOrder: 5,
      infoboxTemplate: JSON.stringify([
        { key: "模组编号", defaultValue: "LOR-X", highlight: true },
        { key: "适用干员", defaultValue: "银灰 (领主)", highlight: true },
        { key: "解锁要求", defaultValue: "精英阶段2 Lv.60 · 信赖 100%" },
        { key: "Stage 3 属性加成", defaultValue: "生命 +230 / 攻击 +65" },
        { key: "升级模组块总计", defaultValue: "模组数据块 × 12" },
      ]),
    },
  });

  // 4. 多维筛选标签（对照 PRTS 常用检索维度）
  const tagDefs = [
    { name: "近卫", slug: "class-guard", group: "职业与类型" },
    { name: "术师", slug: "class-caster", group: "职业与类型" },
    { name: "狙击", slug: "class-sniper", group: "职业与类型" },
    { name: "重装", slug: "class-defender", group: "职业与类型" },
    { name: "先锋", slug: "class-vanguard", group: "职业与类型" },
    { name: "领袖敌方", slug: "enemy-boss", group: "职业与类型" },
    { name: "精英敌方", slug: "enemy-elite", group: "职业与类型" },
    { name: "主题曲关卡", slug: "stage-mainline", group: "职业与类型" },
    { name: "物资筹备", slug: "stage-supply", group: "职业与类型" },

    { name: "近战位", slug: "pos-melee", group: "位置与伤害" },
    { name: "远程位", slug: "pos-ranged", group: "位置与伤害" },
    { name: "物理伤害", slug: "dmg-physical", group: "位置与伤害" },
    { name: "法术伤害", slug: "dmg-arts", group: "位置与伤害" },
    { name: "治疗支援", slug: "role-heal", group: "位置与伤害" },

    { name: "罗德岛", slug: "faction-rhodes", group: "阵营势力" },
    { name: "喀兰贸易", slug: "faction-karlan", group: "阵营势力" },
    { name: "企鹅物流", slug: "faction-penguin", group: "阵营势力" },
    { name: "莱茵生命", slug: "faction-rhine", group: "阵营势力" },
    { name: "整合运动", slug: "faction-reunion", group: "阵营势力" },

    { name: "反隐", slug: "trait-anti-stealth", group: "关键检索" },
    { name: "费用回复", slug: "trait-dp", group: "关键检索" },
    { name: "高双抗", slug: "trait-high-res", group: "关键检索" },
    { name: "固源岩产出", slug: "drop-orirock", group: "关键检索" },
  ];

  const tagMap: Record<string, string> = {};
  for (const t of tagDefs) {
    const created = await prisma.tag.create({ data: t });
    tagMap[t.slug] = created.id;
  }

  async function seedEntry(params: {
    slug: string;
    categoryId: string;
    authorId: string;
    isFeatured?: boolean;
    viewCount: number;
    tagSlugs: string[];
    revisions: Array<{
      editorId: string;
      changeSummary: string;
      title: string;
      subtitle: string;
      summary: string;
      rarity: string;
      coverImage: string;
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
        coverEmoji: "PRTS",
        coverImage: latest.coverImage,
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
          coverEmoji: "PRTS",
          coverImage: rev.coverImage,
          infoboxData: JSON.stringify(rev.infobox),
          tagsSnapshot: JSON.stringify(rev.tagNames),
          changeSummary: rev.changeSummary,
          isRollback: false,
          editorId: rev.editorId,
          createdAt: new Date(Date.now() - rev.minutesAgo * 60 * 1000),
        },
      });
    }

    return article;
  }

  // ==================== 一、干员一览 (Operators) ====================

  const silverAsh = await seedEntry({
    slug: "silverash",
    categoryId: catOperators.id,
    authorId: admin.id,
    isFeatured: true,
    viewCount: 842,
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
        changeSummary: "录入干员银灰基础档案与精英二满级白值",
        title: "银灰",
        subtitle: "SilverAsh · 近卫 / 领主",
        summary:
          "喀兰贸易公司董事长，谢拉格军阀，六星领主近卫干员。收录各阶段属性面板、双天赋、技能专精与精英化消耗。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/silverash.png",
        infobox: [
          { key: "职业 / 分支", value: "近卫 / 领主", highlight: true },
          { key: "英文代号 / 编号", value: "SilverAsh · JC01" },
          { key: "阵营 / 出身", value: "喀兰贸易 / 谢拉格" },
          { key: "位置 / 标签", value: "近战位 · 输出 / 支援" },
          { key: "部署费用", value: "18 → 20", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 2" },
          { key: "攻击间隔", value: "1.3s" },
          { key: "精二满级生命", value: "2560" },
          { key: "精二满级攻击", value: "713" },
          { key: "精二满级防御 / 法抗", value: "397 / 10" },
        ],
        tagNames: ["近卫", "近战位", "物理伤害", "喀兰贸易"],
        minutesAgo: 3200,
        content: `## 分支特性

可以进行远程攻击，但此时攻击力降低至 **80%**。

## 属性面板

| 属性 | 精英0 1级 | 精英0 满级 | 精英1 满级 | 精英2 满级 |
| :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 1106 | 1480 | 1922 | **2560** |
| 攻击 | 297 | 425 | 556 | **713** |
| 防御 | 189 | 263 | 334 | **397** |
| 法术抗性 | 5.0 | 5.0 | 10.0 | **10.0** |

## 技能数据（三技能：真银斩）

| 等级 | 初始技力 | 技力消耗 | 持续时间 | 技能效果 |
| :--- | :--- | :--- | :--- | :--- |
| 7级 | 65 | 90 | 24 秒 | 防御力-70%，攻击力+155%，攻击范围扩大，同时攻击至多 5 个目标 |
| 专精三 | 75 | 90 | 30 秒 | 防御力-70%，攻击力**+200%**，攻击范围扩大，同时攻击至多 **6** 个目标 |`,
      },
      {
        editorId: editor.id,
        changeSummary: "补充信赖加成、画师配音档案及精二/专三材料需求",
        title: "银灰",
        subtitle: "SilverAsh · 近卫 / 领主",
        summary:
          "喀兰贸易公司董事长，六星领主近卫干员。收录各阶段属性面板、信赖潜能加成、双天赋参数及精英化专精材料消耗。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/silverash.png",
        infobox: [
          { key: "职业 / 分支", value: "近卫 / 领主", highlight: true },
          { key: "英文代号 / 编号", value: "SilverAsh · JC01" },
          { key: "阵营 / 出身", value: "喀兰贸易 / 谢拉格" },
          { key: "位置 / 标签", value: "近战位 · 输出 / 支援" },
          { key: "部署费用", value: "18 → 20 (潜能-2)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 2" },
          { key: "攻击间隔", value: "1.3s" },
          { key: "精二满级生命", value: "2560" },
          { key: "精二满级攻击", value: "713 (+50 信赖)" },
          { key: "精二满级防御 / 法抗", value: "397 (+45 信赖) / 10" },
          { key: "画师 / 配音", value: "唯@W / 小西克幸 · 吴磊" },
        ],
        tagNames: ["近卫", "近战位", "物理伤害", "喀兰贸易", "反隐"],
        minutesAgo: 1200,
        content: `## 分支特性

可以进行远程攻击，但此时攻击力降低至 **80%**。

## 属性面板

| 属性 | 精英0 1级 | 精英0 满级 | 精英1 满级 | 精英2 满级 | 信赖加成上限 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 1106 | 1480 | 1922 | **2560** | — |
| 攻击 | 297 | 425 | 556 | **713** | **+50** |
| 防御 | 189 | 263 | 334 | **397** | **+45** |
| 法术抗性 | 5.0 | 5.0 | 10.0 | **10.0** | — |

## 天赋

- **第一天赋 · 领袖**（精英2 / 潜能5）：攻击力 **+10% (+12%)**，所有干员的再部署时间 **-10% (-12%)**。
- **第二天赋 · 鹰眼视觉**（精英2）：攻击范围内敌人的**隐匿效果失效**。

## 技能数据（专精等级三）

| 技能 | 回复 / 触发 | 初始 / 消耗 / 持续 | 专精三 (Rank 10) 效果 |
| :--- | :--- | :--- | :--- |
| 强力击·γ型 | 攻击回复 / 自动 | 0 / 3 / — | 下次攻击的攻击力提高至 **290%** |
| 雪境生存法则 | 自动回复 / 手动 | 0 / 4 / 切换 | 攻击范围缩小，防御力 **+100%**，每秒恢复最大生命的 **6.0%** |
| **真银斩** | 自动回复 / 手动 | 75 / 90 / 30s | 防御力 -70%，攻击力 **+200%**，攻击范围扩大，同时攻击至多 **6** 个目标（视作近战攻击） |

## 精英化与专精材料

- **精英阶段 2**：龙门币 × 180,000、近卫双芯片 × 4、[[D32钢]] × 4、提纯源岩 × 6
- **真银斩 专精三**：技巧概要·卷3 × 15、[[D32钢]] × 6、白马醇 × 5`,
      },
      {
        editorId: admin.id,
        changeSummary: "关联专属模组「雪境猎手徽记 (LOR-X)」面板与特性数据",
        title: "银灰",
        subtitle: "SilverAsh · 近卫 / 领主",
        summary:
          "喀兰贸易公司董事长，六星领主近卫干员。收录满级信赖属性面板、双天赋、三技能专精倍率、精英化材料及 LOR-X 模组关联数据。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/silverash.png",
        infobox: [
          { key: "职业 / 分支", value: "近卫 / 领主", highlight: true },
          { key: "英文代号 / 编号", value: "SilverAsh · JC01" },
          { key: "阵营 / 出身", value: "喀兰贸易 / 谢拉格" },
          { key: "位置 / 标签", value: "近战位 · 输出 / 支援" },
          { key: "部署费用", value: "18 → 20 (潜能-2)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 2" },
          { key: "攻击间隔", value: "1.3s" },
          { key: "精二满级生命", value: "2560 (+230 模组)" },
          { key: "精二满级攻击", value: "713 (+50 信赖 / +65 模组)" },
          { key: "精二满级防御 / 法抗", value: "397 (+45 信赖) / 10" },
          { key: "专属模组", value: "LOR-X · 雪境猎手徽记" },
          { key: "画师 / 配音", value: "唯@W / 小西克幸 · 吴磊" },
        ],
        tagNames: ["近卫", "近战位", "物理伤害", "喀兰贸易", "反隐"],
        minutesAgo: 150,
        content: `## 分支特性与专属模组

- **基础特性**：可以进行远程攻击，但此时攻击力降低至 **80%**。
- **专属模组**：[[雪境猎手徽记]]（` + "`LOR-X`" + ` Stage 3）—— 远程攻击不再降低攻击力，攻击被阻挡敌人时攻击力提升至 **110%**，并提供 **生命+230、攻击+65** 与第一天赋再部署缩减强化。

## 属性面板

| 属性 | 精英0 1级 | 精英0 满级 | 精英1 满级 | 精英2 满级 | 信赖加成上限 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 1106 | 1480 | 1922 | **2560** | — |
| 攻击 | 297 | 425 | 556 | **713** | **+50** |
| 防御 | 189 | 263 | 334 | **397** | **+45** |
| 法术抗性 | 5.0 | 5.0 | 10.0 | **10.0** | — |

## 天赋

- **第一天赋 · 领袖**（精英2 / 潜能5）：攻击力 **+10% (+12%)**，所有干员的再部署时间 **-10% (-12%)**。
- **第二天赋 · 鹰眼视觉**（精英2）：攻击范围内敌人的**隐匿效果失效**。

## 技能数据（专精等级三）

| 技能 | 回复 / 触发 | 初始 / 消耗 / 持续 | 专精三 (Rank 10) 效果 |
| :--- | :--- | :--- | :--- |
| 强力击·γ型 | 攻击回复 / 自动 | 0 / 3 / — | 下次攻击的攻击力提高至 **290%** |
| 雪境生存法则 | 自动回复 / 手动 | 0 / 4 / 切换 | 攻击范围缩小，防御力 **+100%**，每秒恢复最大生命的 **6.0%** |
| **真银斩** | 自动回复 / 手动 | 75 / 90 / 30s | 防御力 -70%，攻击力 **+200%**，攻击范围扩大，同时攻击至多 **6** 个目标（视作近战攻击） |

## 精英化与专精材料

- **精英阶段 2**：龙门币 × 180,000、近卫双芯片 × 4、[[D32钢]] × 4、提纯源岩 × 6
- **真银斩 专精三**：技巧概要·卷3 × 15、[[D32钢]] × 6、白马醇 × 5`,
      },
    ],
  });

  await seedEntry({
    slug: "eyjafjalla",
    categoryId: catOperators.id,
    authorId: editor.id,
    isFeatured: true,
    viewCount: 635,
    tagSlugs: ["class-caster", "pos-ranged", "dmg-arts", "faction-rhodes"],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入干员艾雅法拉属性面板",
        title: "艾雅法拉",
        subtitle: "Eyjafjalla · 术师 / 中坚术师",
        summary:
          "莱塔尼亚火山地质学者，六星中坚术师干员。收录满级法术面板、术师全局攻击光环及点燃/火山专精倍率。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/eyjafjalla.png",
        infobox: [
          { key: "职业 / 分支", value: "术师 / 中坚术师", highlight: true },
          { key: "英文代号 / 编号", value: "Eyjafjalla · LM04" },
          { key: "阵营 / 出身", value: "罗德岛 / 莱塔尼亚" },
          { key: "位置 / 标签", value: "远程位 · 输出 / 削弱" },
          { key: "部署费用", value: "19 → 21", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 1" },
          { key: "攻击间隔", value: "1.6s" },
          { key: "精二满级生命", value: "1743" },
          { key: "精二满级攻击", value: "645 (+90 信赖)" },
          { key: "精二满级防御 / 法抗", value: "122 / 20" },
        ],
        tagNames: ["术师", "远程位", "法术伤害", "罗德岛"],
        minutesAgo: 2100,
        content: `## 分支特性\n\n攻击造成**法术伤害**。`,
      },
      {
        editorId: admin.id,
        changeSummary: "补全炎息/乱火双天赋及点燃、火山专精三参数表",
        title: "艾雅法拉",
        subtitle: "Eyjafjalla · 术师 / 中坚术师",
        summary:
          "莱塔尼亚火山地质学者，六星中坚术师干员。收录满级法术面板、术师全局攻击光环及点燃/火山专精倍率。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/eyjafjalla.png",
        infobox: [
          { key: "职业 / 分支", value: "术师 / 中坚术师", highlight: true },
          { key: "英文代号 / 编号", value: "Eyjafjalla · LM04" },
          { key: "阵营 / 出身", value: "罗德岛 / 莱塔尼亚" },
          { key: "位置 / 标签", value: "远程位 · 输出 / 削弱" },
          { key: "部署费用", value: "19 → 21 (潜能-2)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 1" },
          { key: "攻击间隔", value: "1.6s" },
          { key: "精二满级生命", value: "1743" },
          { key: "精二满级攻击", value: "645 (+90 信赖)" },
          { key: "精二满级防御 / 法抗", value: "122 / 20" },
          { key: "画师 / 配音", value: "Anmi / 种田梨沙 · 陶典" },
        ],
        tagNames: ["术师", "远程位", "法术伤害", "罗德岛"],
        minutesAgo: 320,
        content: `## 分支特性

攻击造成**法术伤害**。面对高防御低法抗敌方单位（如 [[粉碎攻坚手]]）具备极高有效输出。

## 属性面板

| 属性 | 精英0 1级 | 精英0 满级 | 精英1 满级 | 精英2 满级 | 信赖加成上限 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 732 | 1046 | 1345 | **1743** | — |
| 攻击 | 292 | 412 | 535 | **645** | **+90** |
| 防御 | 46 | 77 | 106 | **122** | — |
| 法术抗性 | 10.0 | 10.0 | 15.0 | **20.0** | — |

## 天赋

- **第一天赋 · 炎息**（精英2 / 潜能5）：在场时，所有【术师】干员的攻击力 **+14% (+16%)**。
- **第二天赋 · 乱火**（精英2 / 潜能3）：部署后立即随机获得 **7~15 (9~17)** 点技力。

## 核心技能专精三 (Rank 10)

| 技能 | 初始 / 消耗 / 持续 | 专精三参数 |
| :--- | :--- | :--- |
| **点燃** (二技能) | 0 / 5 / 瞬发（可充能 3 次） | 下次攻击造成 **370%** 法术伤害，周围敌人受到一半伤害，主目标法术抗性 **-25%**（持续 6 秒） |
| **火山** (三技能) | 55 / 80 / 15s | 攻击力 **+130%**，攻击范围扩大，攻击间隔缩短（**-1.1s**，实际 **0.5s**），同时攻击至多 **6** 个随机目标 |`,
      },
    ],
  });

  await seedEntry({
    slug: "exusiai",
    categoryId: catOperators.id,
    authorId: editor.id,
    isFeatured: false,
    viewCount: 512,
    tagSlugs: ["class-sniper", "pos-ranged", "dmg-physical", "faction-penguin"],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入六星速射手干员「能天使」面板与过载模式参数",
        title: "能天使",
        subtitle: "Exusiai · 狙击 / 速射手",
        summary:
          "企鹅物流成员，六星速射手分支狙击干员。攻击间隔 1.0s，三技能「过载模式」专精三可进行 5 连射高频物理输出。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/exusiai.png",
        infobox: [
          { key: "职业 / 分支", value: "狙击 / 速射手", highlight: true },
          { key: "英文代号 / 编号", value: "Exusiai · PL03" },
          { key: "阵营 / 出身", value: "企鹅物流 / 拉特兰" },
          { key: "位置 / 标签", value: "远程位 · 输出" },
          { key: "部署费用", value: "12 → 14 (潜能-2)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 1" },
          { key: "攻击间隔", value: "1.0s" },
          { key: "精二满级生命", value: "1673" },
          { key: "精二满级攻击", value: "540 (+90 信赖)" },
          { key: "精二满级防御 / 法抗", value: "161 / 0" },
          { key: "画师 / 配音", value: "幻象黑兔 / 石见舞菜香 · 蔡书瑾" },
        ],
        tagNames: ["狙击", "远程位", "物理伤害", "企鹅物流"],
        minutesAgo: 880,
        content: `## 分支特性

优先攻击**空中单位**。

## 属性面板

| 属性 | 精英0 1级 | 精英0 满级 | 精英1 满级 | 精英2 满级 | 信赖加成上限 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 711 | 1016 | 1338 | **1673** | — |
| 攻击 | 183 | 305 | 427 | **540** | **+90** |
| 防御 | 57 | 96 | 134 | **161** | — |
| 法术抗性 | 0.0 | 0.0 | 0.0 | **0.0** | — |

## 天赋与三技能数据

- **第一天赋 · 快速弹匣**（精英2）：攻击速度 **+12**。
- **第二天赋 · 天使的祝福**（精英2 / 潜能5）：部署后攻击力 **+6% (+8%)**，生命上限 **+10% (+13%)**，并赋予随机一名友方相同效果。
- **三技能 · 过载模式（专精三）**：自动回复 / 自动触发（初始 20 / 消耗 30 / 持续 15s）—— 攻击变为 **5 连射**，每次射击造成攻击力 **110%** 的物理伤害，攻击间隔微幅缩短（**-0.22s**，实际间隔 **0.78s**）。`,
      },
    ],
  });

  await seedEntry({
    slug: "saria",
    categoryId: catOperators.id,
    authorId: admin.id,
    isFeatured: false,
    viewCount: 478,
    tagSlugs: [
      "class-defender",
      "pos-melee",
      "role-heal",
      "faction-rhine",
    ],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "录入六星守护者重装「塞雷娅」面板与钙质化数据",
        title: "塞雷娅",
        subtitle: "Saria · 重装 / 守护者",
        summary:
          "前莱茵生命防卫科主任，六星守护者重装干员。兼具地面三阻挡、群体治疗技力回复与大范围法术易伤力场「钙质化」。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/saria.png",
        infobox: [
          { key: "职业 / 分支", value: "重装 / 守护者", highlight: true },
          { key: "英文代号 / 编号", value: "Saria · RL03" },
          { key: "阵营 / 出身", value: "莱茵生命 / 哥伦比亚" },
          { key: "位置 / 标签", value: "近战位 · 防护 / 治疗 / 支援" },
          { key: "部署费用", value: "18 → 20 → 22", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 3" },
          { key: "攻击间隔", value: "1.2s" },
          { key: "精二满级生命", value: "3150" },
          { key: "精二满级攻击", value: "485 (+50 信赖)" },
          { key: "精二满级防御 / 法抗", value: "595 (+60 信赖) / 10" },
        ],
        tagNames: ["重装", "近战位", "治疗支援", "莱茵生命"],
        minutesAgo: 760,
        content: `## 分支特性

技能可以**治疗友方单位**。

## 属性面板

| 属性 | 精英0 1级 | 精英1 满级 | 精英2 满级 | 信赖加成上限 |
| :--- | :--- | :--- | :--- | :--- |
| 生命上限 | 1309 | 2266 | **3150** | — |
| 攻击 | 200 | 375 | **485** | **+50** |
| 防御 | 248 | 457 | **595** | **+60** |
| 法术抗性 | 10.0 | 10.0 | **10.0** | — |

## 天赋与核心技能（专精三）

- **第一天赋 · 莱茵充能护服**：在场每满 20 秒，攻击力 **+5%**，防御力 **+4%**，最多叠加 5 层。
- **第二天赋 · 精神回复**：每次恢复友方单位生命值时，额外恢复该目标 **1 点** 技力。
- **一技能 · 急救**：充能 3 层（消耗 4），下次治疗恢复一名生命低于 50% 的友方相当于攻击力 **180%** 的生命。
- **三技能 · 钙质化**（初始 70 / 消耗 80 / 持续 30s）：附近所有友方每秒恢复塞雷娅攻击力 **35%** 的生命；范围内所有敌方移动速度 **-60%**，受到的**法术伤害 +55%**（完美联动 [[艾雅法拉]]）。`,
      },
    ],
  });

  await seedEntry({
    slug: "myrtle",
    categoryId: catOperators.id,
    authorId: editor.id,
    isFeatured: false,
    viewCount: 446,
    tagSlugs: [
      "class-vanguard",
      "pos-melee",
      "dmg-physical",
      "faction-rhodes",
      "trait-dp",
    ],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入四星执旗手干员「桃金娘」面板与回费速率参数",
        title: "桃金娘",
        subtitle: "Myrtle · 先锋 / 执旗手",
        summary:
          "罗德岛四星执旗手先锋干员。一技能「支援号令·β型」专精三初始 13 技力、消耗 22 技力，8 秒内回复 14 点部署费用。",
        rarity: "RARE",
        coverImage: "/images/entries/myrtle.png",
        infobox: [
          { key: "职业 / 分支", value: "先锋 / 执旗手", highlight: true },
          { key: "英文代号 / 编号", value: "Myrtle · RCX2" },
          { key: "阵营 / 出身", value: "罗德岛 / 杜林" },
          { key: "位置 / 标签", value: "近战位 · 费用回复 / 治疗" },
          { key: "部署费用", value: "8 → 10 (满潜 8)", highlight: true },
          { key: "再部署 / 阻挡数", value: "70s / 1" },
          { key: "攻击间隔", value: "1.3s" },
          { key: "精二满级生命", value: "1565" },
          { key: "精二满级攻击", value: "520 (+55 信赖)" },
          { key: "精二满级防御 / 法抗", value: "305 (+25 信赖) / 0" },
        ],
        tagNames: ["先锋", "近战位", "物理伤害", "罗德岛", "费用回复"],
        minutesAgo: 690,
        content: `## 分支特性

技能发动期间**阻挡数变为 0**。

## 技能专精三回费效率表

| 技能 | 初始技力 | 技力消耗 | 持续时间 | 总回复费用 | 周期回费效率 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **支援号令·β型** (一技能) | **13** | **22** | 8 秒 | **14** | **0.467 DP/s** |
| **治愈之翼** (二技能) | **12** | **24** | 16 秒 | **16** | 0.400 DP/s（每秒治疗周围一名友方 50% 攻击力生命） |`,
      },
    ],
  });

  // ==================== 二、敌人一览 (Enemies) ====================

  const patriot = await seedEntry({
    slug: "patriot",
    categoryId: catEnemies.id,
    authorId: admin.id,
    isFeatured: true,
    viewCount: 695,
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
        changeSummary: "录入敌方领袖「爱国者 (R6)」基础三维评级",
        title: "爱国者",
        subtitle: "R6 · 领袖敌方档案（博卓卡斯替）",
        summary:
          "整合运动最后的纯血温迪戈指挥官（编号 R6）。收录行军姿态（2100 防御 / 90 法抗）与毁灭姿态两阶段完整三维数值。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/patriot.png",
        infobox: [
          { key: "敌人编号 / 地位", value: "R6 · 领袖", highlight: true },
          { key: "种类 (种族)", value: "萨卡兹（温迪戈）" },
          { key: "攻击方式", value: "近战", highlight: true },
          { key: "耐久评级 / 数值", value: "S (45000)" },
          { key: "攻击力评级 / 数值", value: "S (1600)" },
          { key: "防御力评级 / 数值", value: "A (500)" },
          { key: "法术抗性评级 / 数值", value: "A (45)" },
          { key: "攻击间隔 / 移速", value: "4.0s / 0.5" },
          { key: "重量等级 / 目标价值", value: "7 / 2" },
        ],
        tagNames: ["领袖敌方", "近战位", "物理伤害", "整合运动", "高双抗"],
        minutesAgo: 1850,
        content: `## 基础三维属性\n\n登场关卡：[[7-18 爱国者之死]]。`,
      },
      {
        editorId: editor.id,
        changeSummary: "补充双阶段姿态数值对照表、四连击与远程投矛倍率",
        title: "爱国者",
        subtitle: "R6 · 领袖敌方档案（博卓卡斯替）",
        summary:
          "整合运动温迪戈指挥官（编号 R6）。完整收录行军姿态（2100 防御 / 90 法抗）与毁灭姿态三维属性、四连击/投矛伤害系数及异常免疫。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/patriot.png",
        infobox: [
          { key: "敌人编号 / 地位", value: "R6 · 领袖", highlight: true },
          { key: "种类 (种族)", value: "萨卡兹（温迪戈）" },
          { key: "攻击方式", value: "近战 + 二阶段远程投矛", highlight: true },
          { key: "耐久评级 / 数值", value: "S (45000 / 突袭 58500)" },
          { key: "攻击力评级 / 数值", value: "S (1600 / 二阶段 1920)" },
          { key: "防御力评级 / 数值", value: "A (一阶段 2100 → 二阶段 500)" },
          { key: "法术抗性评级 / 数值", value: "A (一阶段 90 → 二阶段 45)" },
          { key: "攻击间隔 / 移速", value: "4.0s (二阶段 2.8s) / 0.5" },
          { key: "重量等级 / 目标价值", value: "7 / 2" },
        ],
        tagNames: ["领袖敌方", "近战位", "物理伤害", "整合运动", "高双抗"],
        minutesAgo: 260,
        content: `## 阶段姿态数值对比

主要登场关卡：[[7-18 爱国者之死]]。**异常抗性**：免疫晕眩、睡眠、冻结、浮空。

| 阶段姿态 | 生命值 | 攻击力 | 防御力 | 法术抗性 | 攻击间隔 | 移动速度 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **第一形态 · 行军姿态** | 45,000 | 1,600 (×4连击) | **2,100** (500+1600) | **90** (45+45) | 4.0 秒 | 0.50 |
| **第二形态 · 毁灭姿态** | 45,000 | **1,920** (+20%) | **500** | **45** | 2.8 秒 | 0.60 |
| **7-18 突袭修正 (+30% HP)** | **58,500** | 同上 | 同上 | 同上 | 同上 | 同上 |

## 能力参数说明

- **行军姿态**：防御力 +1600，法术抗性 +45；每次普攻连续造成 **4 次** 100% 物理伤害；在场令所有敌方攻击力 +10%、防御力 +200。
- **复苏阶段**：首次被击倒后耗时 **30 秒** 复活，期间每秒对半径 1.7 格内我方单位造成 **300 点真实伤害**。
- **毁灭姿态**：移除行军双抗加成，攻击力提升至 120%；每 **15 秒** 对全场最远高台单位投矛，造成 **145% (2,784)** 物理伤害。`,
      },
    ],
  });

  await seedEntry({
    slug: "crusher",
    categoryId: catEnemies.id,
    authorId: editor.id,
    isFeatured: false,
    viewCount: 284,
    tagSlugs: ["enemy-elite", "pos-melee", "dmg-physical", "faction-reunion"],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入精英敌方「粉碎攻坚手 (SD)」三维评级与震荡晕眩计数",
        title: "粉碎攻坚手",
        subtitle: "SD · 整合运动精英重装敌方档案",
        summary:
          "编号 SD 的重型近战精英敌人。耐久 10000、攻击 1000、防御 1000、法抗 0，每第 3 次攻击使目标晕眩 3.5 秒。",
        rarity: "EPIC",
        coverImage: "/images/entries/crusher.png",
        infobox: [
          { key: "敌人编号 / 地位", value: "SD · 精英", highlight: true },
          { key: "种类 (种族)", value: "无特殊分类" },
          { key: "攻击方式", value: "近战", highlight: true },
          { key: "耐久评级 / 数值", value: "A (10000)" },
          { key: "攻击力评级 / 数值", value: "A (1000)" },
          { key: "防御力评级 / 数值", value: "A (1000)" },
          { key: "法术抗性评级 / 数值", value: "E (0)" },
          { key: "攻击间隔 / 移速", value: "3.8s / 0.65" },
          { key: "重量等级 / 目标价值", value: "4 / 1" },
        ],
        tagNames: ["精英敌方", "近战位", "物理伤害", "整合运动"],
        minutesAgo: 640,
        content: `## 敌方三维面板

| 编号 | 地位 | 耐久 | 攻击力 | 防御力 | 法术抗性 | 攻击间隔 | 移动速度 | 重量 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SD** | 精英 | **10,000** | **1,000** | **1,000** | **0** | 3.8 秒 | 0.65 | 4 |

## 能力机制

- **计数晕眩**：每进行 2 次普通攻击后，**第 3 次攻击**命中我方单位时会使其陷入 **3.5 秒晕眩**（晕眩状态下干员阻挡数降为 0）。
- **抗性弱点**：物理防御高达 1000，但法术抗性为 **0**，极易被 [[艾雅法拉]] 等法术干员快速击破。`,
      },
    ],
  });

  await seedEntry({
    slug: "originium-slug",
    categoryId: catEnemies.id,
    authorId: editor.id,
    isFeatured: false,
    viewCount: 221,
    tagSlugs: ["pos-melee", "dmg-physical"],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入普通敌方「源石虫 (B1)」与亚种对照数据",
        title: "源石虫",
        subtitle: "B1 · 普通感染生物档案",
        summary:
          "编号 B1 的基础野生感染生物。生命 550、攻击 130、双抗均为 0、重量 0 级，广泛分布于 1-7 等主线早期关卡。",
        rarity: "COMMON",
        coverImage: "/images/entries/originium-slug.png",
        infobox: [
          { key: "敌人编号 / 地位", value: "B1 · 普通", highlight: true },
          { key: "种类 (种族)", value: "感染生物" },
          { key: "攻击方式", value: "近战", highlight: true },
          { key: "耐久评级 / 数值", value: "D (550)" },
          { key: "攻击力评级 / 数值", value: "D (130)" },
          { key: "防御力评级 / 数值", value: "E (0)" },
          { key: "法术抗性评级 / 数值", value: "E (0)" },
          { key: "攻击间隔 / 移速", value: "1.7s / 1.0" },
          { key: "重量等级 / 目标价值", value: "0 / 1" },
        ],
        tagNames: ["近战位", "物理伤害"],
        minutesAgo: 610,
        content: `## 同系亚种属性对照

| 编号 | 名称 | 耐久 | 攻击力 | 防御力 | 法术抗性 | 攻击间隔 | 移动速度 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **B1** | 源石虫 | **550** | **130** | 0 | 0 | 1.7 秒 | 1.0 |
| **B2** | 源石虫·α | **1,050** | **180** | 0 | 0 | 1.7 秒 | 1.0 |
| **B3** | 源石虫·β | **1,550** | **260** | 0 | 0 | 1.7 秒 | 1.0 |

高频出现关卡：[[1-7 暴君]]（单场刷新 B1 × 28、B2 × 12）。`,
      },
    ],
  });

  // ==================== 三、关卡一览 (Stages) ====================

  const stage17 = await seedEntry({
    slug: "stage-1-7",
    categoryId: catStages.id,
    authorId: admin.id,
    isFeatured: true,
    viewCount: 910,
    tagSlugs: ["stage-mainline", "drop-orirock"],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "录入主题曲 EP01 关卡「1-7 暴君」场地参数",
        title: "1-7 暴君",
        subtitle: "主题曲 EP01 黑暗时代·下 · 主线关卡资料",
        summary:
          "理智消耗仅 6 点的主线固定掉落关卡，每局稳定产出 1~2 个固源岩（单件期望约 4.82 理智）。收录场地参数、敌方编制与掉率表。",
        rarity: "MECHANIC",
        coverImage: "/images/entries/stage-1-7.png",
        infobox: [
          { key: "作战编号", value: "1-7", highlight: true },
          { key: "行动名称", value: "暴君" },
          { key: "所属主题", value: "主题曲 EP01 · 黑暗时代·下" },
          { key: "推荐平均等级", value: "Lv.12" },
          { key: "理智消耗", value: "6", highlight: true },
          { key: "部署上限 / 目标生命", value: "8 / 3（突袭 1）" },
          { key: "初始费用 / 上限", value: "10 / 99" },
          { key: "敌方总数", value: "57" },
        ],
        tagNames: ["主题曲关卡", "固源岩产出"],
        minutesAgo: 2300,
        content: `## 作战基础参数\n\n三星条件：消灭所有敌人，且未损失目标生命。`,
      },
      {
        editorId: editor.id,
        changeSummary: "补全 57 名敌方单位明细与企鹅物流固源岩掉率统计",
        title: "1-7 暴君",
        subtitle: "主题曲 EP01 黑暗时代·下 · 主线关卡资料",
        summary:
          "理智消耗仅 6 点的主线固定掉落关卡，每局稳定产出 1~2 个固源岩（单件期望约 4.82 理智）。收录场地参数、敌方编制与掉率表。",
        rarity: "MECHANIC",
        coverImage: "/images/entries/stage-1-7.png",
        infobox: [
          { key: "作战编号", value: "1-7", highlight: true },
          { key: "行动名称", value: "暴君" },
          { key: "所属主题", value: "主题曲 EP01 · 黑暗时代·下" },
          { key: "推荐平均等级", value: "Lv.12" },
          { key: "理智消耗", value: "6（单件固源岩 ≈ 4.82 理智）", highlight: true },
          { key: "部署上限 / 目标生命", value: "8 / 3（突袭 1）" },
          { key: "初始费用 / 上限", value: "10 / 99" },
          { key: "敌方总数", value: "57" },
          { key: "三星条件", value: "消灭所有敌人，且未损失目标生命" },
        ],
        tagNames: ["主题曲关卡", "固源岩产出"],
        minutesAgo: 190,
        content: `## 场地与突袭附加条件

- **场景装置**：震撼装置 × 2（消耗 5 部署费用引爆，令周围敌方单位眩晕）
- **突袭附加条件**：我方防御点可承受的敌方数量变为 **1**

## 敌方情报（共计 57）

| 敌人名称 | 编号 | 地位 | 数量 | 面板摘要 |
| :--- | :--- | :--- | :--- | :--- |
| [[源石虫]] | B1 | 普通 | **28** | 生命 550 / 攻击 130 / 双抗 0 |
| 源石虫·α | B2 | 普通 | **12** | 生命 1050 / 攻击 180 / 双抗 0 |
| 士兵 | S1 | 普通 | **10** | 生命 1650 / 攻击 200 / 防御 100 |
| 暴徒 | K1 | 普通 | **6** | 生命 1500 / 攻击 260 / 防御 50 |
| 萨卡兹大剑手 | W1 | 精英 | **1** | 生命 10000 / 攻击 600 / 法抗 20 |

## 掉落汇报（企鹅物流大样本均值）

| 道具名称 | 掉落类型 | 综合掉率 | 单件期望理智 |
| :--- | :--- | :--- | :--- |
| [[固源岩]] | 常规固定（1~2 个） | **124.5%** | **4.82 理智** |
| 基础作战记录 | 常规额外 | 24.8% | 24.19 理智 |
| 酯原料 | 常规小概率 | 10.2% | 58.82 理智 |`,
      },
    ],
  });

  await seedEntry({
    slug: "stage-7-18",
    categoryId: catStages.id,
    authorId: admin.id,
    isFeatured: false,
    viewCount: 540,
    tagSlugs: ["stage-mainline", "enemy-boss"],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "录入主题曲 EP07 关底「7-18 爱国者之死」参数与掉落",
        title: "7-18 爱国者之死",
        subtitle: "主题曲 EP07 苦难摇篮 · 关底首领作战资料",
        summary:
          "第七章苦难摇篮关底关卡，理智消耗 21，预置 3 枚干扰地雷，关底首领为 R6 爱国者（突袭模式下生命值提升至 58500）。",
        rarity: "MECHANIC",
        coverImage: "/images/entries/stage-7-18.png",
        infobox: [
          { key: "作战编号", value: "7-18", highlight: true },
          { key: "行动名称", value: "爱国者之死" },
          { key: "所属主题", value: "主题曲 EP07 · 苦难摇篮" },
          { key: "推荐平均等级", value: "精英阶段2 Lv.20" },
          { key: "理智消耗", value: "21", highlight: true },
          { key: "部署上限 / 目标生命", value: "8 / 3" },
          { key: "初始费用 / 上限", value: "20 / 99" },
          { key: "敌方总数", value: "44（含领袖：爱国者）" },
        ],
        tagNames: ["主题曲关卡", "领袖敌方"],
        minutesAgo: 480,
        content: `## 场地道具与突袭条件

- **预置战术道具**：干扰地雷 × 3（部署费用 5，引爆造成 **2500 点真实伤害** 并施加 10 秒 50% 脆弱效果）
- **突袭附加条件**：[[爱国者]] 的生命值大幅提升（**+30%**，达 **58,500**）

## 主要敌方编制与常规掉落

- **核心敌方**：[[爱国者]] × 1、游击队盾卫 × 5、游击队传令兵 × 8、萨卡兹狙击手/战士 × 30
- **常规材料掉落**：**全新装置**（罕见，约 23.8%）、固源岩组（小概率，约 18.2%）`,
      },
    ],
  });

  await seedEntry({
    slug: "stage-ce-6",
    categoryId: catStages.id,
    authorId: editor.id,
    isFeatured: false,
    viewCount: 392,
    tagSlugs: ["stage-supply"],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入物资筹备「CE-6 高空坠物」龙门币产出与理智效率数据",
        title: "CE-6 高空坠物",
        subtitle: "物资筹备 · 货物运送第六关（龙门币日常本）",
        summary:
          "物资筹备「货物运送」最高难度关卡，消耗 36 理智三星通关固定产出 10,000 龙门币（折合 277.8 龙门币 / 理智）。",
        rarity: "MECHANIC",
        coverImage: "/images/entries/stage-ce-6.png",
        infobox: [
          { key: "作战编号", value: "CE-6", highlight: true },
          { key: "行动名称", value: "高空坠物" },
          { key: "所属主题", value: "物资筹备 · 货物运送" },
          { key: "开放周期", value: "每周二、四、六、日开放" },
          { key: "理智消耗", value: "36（固定产出 10,000 龙门币）", highlight: true },
          { key: "推荐平均等级", value: "精英阶段2 Lv.15" },
          { key: "部署上限 / 目标生命", value: "9 / 3" },
          { key: "敌方总数", value: "58" },
        ],
        tagNames: ["物资筹备"],
        minutesAgo: 420,
        content: `## 货物运送系列理智收益对比

| 关卡编号 | 理智消耗 | 三星固定龙门币产出 | 单位理智收益 |
| :--- | :--- | :--- | :--- |
| CE-4 国际重犯 | 25 | 5,700 龙门币 | 228.0 龙门币 / 理智 |
| CE-5 护卫任务 | 30 | 7,500 龙门币 | 250.0 龙门币 / 理智 |
| **CE-6 高空坠物** | **36** | **10,000 龙门币** | **277.8 龙门币 / 理智** |`,
      },
    ],
  });

  // ==================== 四、道具一览 (Items) ====================

  await seedEntry({
    slug: "d32-steel",
    categoryId: catItems.id,
    authorId: editor.id,
    isFeatured: true,
    viewCount: 465,
    tagSlugs: ["faction-rhodes"],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入五级稀有材料「D32钢」合成配方与需求干员表",
        title: "D32钢",
        subtitle: "养成材料 · T5 罕见金属合成物资",
        summary:
          "自然界中不应存在的极致金属材料，用于六星干员精英阶段二晋升与高阶技能专精三，由三水锰矿、五水研磨石与 RMA70-24 加工合成。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/d32-steel.png",
        infobox: [
          { key: "道具分类", value: "养成材料 (T5 罕见)", highlight: true },
          { key: "主要用途", value: "六星精英二 / 技能专精三", highlight: true },
          { key: "加工站配方", value: "三水锰矿×1 + 五水研磨石×1 + RMA70-24×1" },
          { key: "合成龙门币 / 心情", value: "400 龙门币 / 8 点心情" },
          { key: "常规关卡掉落", value: "无直接常规掉落" },
        ],
        tagNames: ["罗德岛"],
        minutesAgo: 380,
        content: `## 加工站合成配方

| 合成产物 | 材料 1 | 材料 2 | 材料 3 | 龙门币 | 心情消耗 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **D32钢 × 1** | 三水锰矿 × 1 | 五水研磨石 × 1 | RMA70-24 × 1 | 400 | 8 |

> 同阶 T5 合成材料还包括 [[双极纳米片]]、聚合剂、晶体电子单元与烧结核凝晶。

## 代表性消耗干员与模组

| 消耗对象 | 用途项目 | 消耗数量 |
| :--- | :--- | :--- |
| [[银灰]] | 精英化阶段二晋升 | **× 4** |
| [[银灰]] | 三技能「真银斩」专精三 | **× 6** |
| [[雪境猎手徽记]] | 专属模组解锁与升级（Stage 1~3） | **× 2 + 聚合剂 等** |`,
      },
    ],
  });

  await seedEntry({
    slug: "orirock-cube",
    categoryId: catItems.id,
    authorId: editor.id,
    isFeatured: false,
    viewCount: 318,
    tagSlugs: ["drop-orirock"],
    revisions: [
      {
        editorId: editor.id,
        changeSummary: "录入基础养成材料「固源岩」掉率对比与上位合成树",
        title: "固源岩",
        subtitle: "养成材料 · T2 源岩系基础工业物资",
        summary:
          "从地表开采出的岩石块，广泛用于合成固源岩组、提纯源岩及搓玉订单。全游戏理智效率最高刷取关卡为 1-7 暴君。",
        rarity: "COMMON",
        coverImage: "/images/entries/orirock-cube.png",
        infobox: [
          { key: "道具分类", value: "养成材料 (T2 常规)", highlight: true },
          { key: "最优掉落关卡", value: "1-7 暴君 (4.82 理智/个)", highlight: true },
          { key: "加工站合成配方", value: "源岩 × 3 + 100 龙门币" },
          { key: "上位合成产物", value: "固源岩组 (需固源岩 × 5)" },
          { key: "贸易站用途", value: "制造站源石碎片生产原料" },
        ],
        tagNames: ["固源岩产出"],
        minutesAgo: 340,
        content: `## 源岩系加工站合成链路

- 源岩 × 3 → **固源岩 × 1**
- **固源岩 × 5** → 固源岩组 × 1
- 固源岩组 × 4 → 提纯源岩 × 1（[[银灰]] 精英二需消耗提纯源岩 × 6，折合 **120 个** 固源岩）

## 常规获取效率对比

- 首选关卡：[[1-7 暴君]]（6 理智固定掉落 1~2 个，综合掉率 **124.5%**，单件期望 **4.82 理智**）。`,
      },
    ],
  });

  // ==================== 五、干员模组 (Modules) ====================

  await seedEntry({
    slug: "module-lor-x-silverash",
    categoryId: catModules.id,
    authorId: admin.id,
    isFeatured: true,
    viewCount: 412,
    tagSlugs: ["class-guard", "faction-karlan"],
    revisions: [
      {
        editorId: admin.id,
        changeSummary: "录入银灰专属模组「雪境猎手徽记 (LOR-X)」三级强化数值",
        title: "雪境猎手徽记",
        subtitle: "LOR-X · 银灰专属领主分支模组",
        summary:
          "干员银灰的 LOR-X 分支专属模组。解锁后移除远程攻击 80% 衰减，Stage 3 提供生命+230、攻击+65 并强化全队再部署缩减天赋。",
        rarity: "LEGENDARY",
        coverImage: "/images/entries/module-lor-x-silverash.png",
        infobox: [
          { key: "模组编号", value: "LOR-X", highlight: true },
          { key: "适用干员", value: "银灰 (近卫 / 领主)", highlight: true },
          { key: "解锁等级要求", value: "精英阶段2 Lv.60 · 信赖 100%" },
          { key: "Stage 3 属性加成", value: "生命上限 +230 / 攻击力 +65" },
          { key: "升级模组块总计", value: "模组数据块 × 12 (4+4+4)" },
        ],
        tagNames: ["近卫", "喀兰贸易"],
        minutesAgo: 240,
        content: `## 模组各等级属性与效果明细

适用干员：[[银灰]]

| 模组等级 | 基础属性加成 | 特性更新与第一天赋「领袖」强化 | 解锁/升级消耗 |
| :--- | :--- | :--- | :--- |
| **Stage 1** | 生命 +150 / 攻击 +45 | **特性更新**：远程攻击不再降低攻击力（恢复 100%），且攻击被阻挡的敌人时攻击力提升至 **110%** | 模组数据块×4、[[D32钢]]×2、龙门币×80,000 |
| **Stage 2** | 生命 +190 / 攻击 +55 | **天赋强化**：攻击力 +12% (+14%)，所有干员再部署时间 -12% (-14%)，周围四格友方再部署时间额外 **-3%** | 模组数据块×4、数据增补仪×20、双极纳米片×3、龙门币×100,000 |
| **Stage 3** | **生命 +230 / 攻击 +65** | **天赋强化**：攻击力 **+13% (+15%)**，所有干员再部署时间 **-12% (-14%)**，周围四格友方再部署时间额外 **-5%** | 模组数据块×4、数据增补条×60、聚合剂×4、龙门币×120,000 |`,
      },
    ],
  });

  // 6. 档案校对评论
  await prisma.comment.createMany({
    data: [
      {
        articleId: silverAsh.id,
        authorId: editor.id,
        content:
          "已将银灰 LOR-X 模组（雪境猎手徽记）拆分为独立模组词条并建立双向内链，可在【历史版本】中对比 v1~v3 的档案修订过程。",
      },
      {
        articleId: patriot.id,
        authorId: admin.id,
        content:
          "核对了 PRTS 敌人一览评级标准：爱国者基础防御 500（A级），行军姿态加算 1600 后达到 2100，法术抗性达 90。",
      },
      {
        articleId: stage17.id,
        authorId: editor.id,
        content:
          "已将掉落汇报中的 [[固源岩]] 与敌方情报中的 [[源石虫]] 全部关联为可点击跳转的档案词条。",
      },
    ],
  });

  console.log(
    "✅ PRTS 风格《明日方舟》数据写入完成！共创建 5 大板块、23 个标签与 14 篇代表性干员/敌人/关卡/道具/模组档案。"
  );

  console.log("PRTS Wiki 数据导入完成", await importPrtsSnapshot(prisma));
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
