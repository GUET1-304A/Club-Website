import { ArrowUpRight, LibraryBig } from 'lucide-react'
import Button from './Button'

export default function ExpertLibraryDemo() {
  return (
    <section aria-labelledby="expert-library-title" className="relative my-12 overflow-hidden rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-7 md:p-10">
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2b5d47] text-white"><LibraryBig aria-hidden="true" className="h-5 w-5" /></div>
          <h2 id="expert-library-title" className="text-2xl font-medium text-[#051A24] md:text-3xl">广投专家库</h2>
          <p className="mt-3 text-sm leading-7 text-[#273C46]">按职级办理专家报名、审批和聘任，支持关键词查档、项目评审和评价。</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-3 md:items-end">
          <Button href="/api/demos/expert-library/launch" target="_blank" rel="noopener noreferrer" className="gap-2">打开专家库 <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Button>
          <p className="text-xs text-[#273C46]">仅限授权访问，台式机启动后可用</p>
        </div>
      </div>
    </section>
  )
}
