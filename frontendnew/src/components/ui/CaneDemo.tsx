import { ArrowUpRight, ChartNoAxesCombined, ClipboardList, Sprout } from 'lucide-react'
import Button from './Button'

function Sugarcane() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 198 194"
      className="pointer-events-none absolute bottom-0 right-[26%] hidden w-[18%] lg:block"
    >
      <circle cx="107" cy="108" r="67" fill="#e3efd9" />
      <circle cx="140" cy="73" r="18" fill="#f2c960" />
      <path d="M0 191Q82 127 198 182V194H0Z" fill="#bfd9a6" />
      <path d="M0 178Q82 148 198 193V194H0Z" fill="#689c76" />
      <g transform="rotate(-9 78 193)">
        <path d="M70 193V70H84V193Z" fill="#60944b" />
        <path d="M73 193V70H78V193Z" fill="#a4c65b" />
        <path d="M69 98H85M69 126H85M69 155H85M69 184H85" stroke="#d5e692" strokeWidth="4" strokeLinecap="round" />
        <path d="M78 81Q61 33 5 46Q42 47 78 81ZM78 75Q86 32 145 29Q111 39 78 75Z" fill="#217451" />
        <path d="M78 79Q54 20 78 2Q74 29 78 79ZM77 76Q92 51 129 68Q98 62 77 76Z" fill="#7dac41" />
        <path d="M77 88Q44 55 16 90Q43 73 77 88Z" fill="#3d8950" />
      </g>
      <g transform="rotate(8 120 193)">
        <path d="M114 193V105H126V193Z" fill="#33774b" />
        <path d="M117 193V105H121V193Z" fill="#8fb947" />
        <path d="M113 127H127M113 152H127M113 177H127" stroke="#d5e692" strokeWidth="4" strokeLinecap="round" />
        <path d="M120 111Q102 74 70 87Q98 88 120 111ZM120 114Q142 70 184 97Q146 92 120 114Z" fill="#236f49" />
        <path d="M120 111Q110 76 127 63Q119 87 120 111ZM120 116Q147 96 172 130Q144 113 120 116Z" fill="#78a649" />
      </g>
      <path d="M16 194Q65 164 117 183Q148 168 184 194Z" fill="#25684c" />
    </svg>
  )
}

export default function CaneDemo() {
  return (
    <section aria-labelledby="cane-demo-title" className="relative my-12 overflow-hidden rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-7 md:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 h-80 w-96 rounded-full bg-[#70ad71]/10 blur-3xl" />
      <Sugarcane />
      <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="lg:max-w-[48%]">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#106647] text-white"><Sprout aria-hidden="true" className="h-6 w-6" /></span>
            <span className="text-xs font-medium tracking-[0.16em] text-[#273C46]">智慧农业 / 甘蔗试验研究工作台</span>
          </div>
          <h2 id="cane-demo-title" className="text-2xl font-medium text-[#051A24] md:text-3xl">蔗见 AI</h2>
          <p className="mt-3 text-sm leading-7 text-[#273C46]">对照两区的株高、茎径和糖分，追踪甘蔗长势，模拟水肥变化对株高的影响。</p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-xs text-[#273C46]">
            <span className="flex items-center gap-2"><ChartNoAxesCombined aria-hidden="true" className="h-4 w-4" />肥效对比</span>
            <span className="flex items-center gap-2"><ClipboardList aria-hidden="true" className="h-4 w-4" />田间记录</span>
            <span className="flex items-center gap-2"><Sprout aria-hidden="true" className="h-4 w-4" />生长模拟</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-3 md:items-end">
          <Button href="/api/demos/cane/launch" target="_blank" rel="noopener noreferrer" className="gap-2">打开蔗见 AI <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Button>
          <p className="text-xs text-[#273C46]">凭访问密码登录，台式机在线时可用</p>
        </div>
      </div>
    </section>
  )
}
