export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 text-center">
      <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
        Game Wiki Engine · 初始化脚手架
      </span>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
        待命名游戏 · 百科图鉴平台
      </h1>
      <p className="mt-4 max-w-xl text-base text-slate-400">
        通用可配置游戏 Wiki 底座正在搭建中，支持结构化信息卡（Infobox）、多维图鉴筛选与词条版本历史对比。
      </p>
    </main>
  );
}
