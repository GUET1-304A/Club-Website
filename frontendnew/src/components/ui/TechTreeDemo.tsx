import { ArrowUpRight, Network } from 'lucide-react'
import Button from './Button'

export default function TechTreeDemo() {
  return (
    <section aria-labelledby="tech-tree-demo-title" className="relative my-12 overflow-hidden rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-7 md:p-10">
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#236064] text-white"><Network aria-hidden="true" className="h-5 w-5" /></div>
          <h2 id="tech-tree-demo-title" className="text-2xl font-medium text-[#051A24] md:text-3xl">棂星实验室科技树</h2>
          <p className="mt-3 text-sm leading-7 text-[#273C46]">查看实验室科研项目、任务进度和贡献排行榜。</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-3 md:items-end">
          <Button href="/projects/techtree/" target="_blank" rel="noopener noreferrer" className="gap-2">打开实验室科技树 <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Button>
          <p className="text-xs text-[#273C46]">台式机在线时可用</p>
        </div>
      </div>
    </section>
  )
}
