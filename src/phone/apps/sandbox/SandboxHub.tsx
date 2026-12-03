import { Pressable } from '../../components/Pressable'
import { useCustomization } from '../../CustomizationContext'

/** 幻境引擎大厅 */
export function SandboxHub({
  onBack,
  onEnterDressUp,
}: {
  onBack: () => void
  onEnterDressUp: () => void
}) {
  const { themeStyle } = useCustomization()

  return (
    <div
      className="flex h-full min-h-0 flex-col bg-[#0c0a12]"
      data-phone-page="app"
      data-app-id="sandbox"
      style={{ ...themeStyle, fontFamily: 'var(--phone-font)', color: '#f2eef8' }}
    >
      <header
        className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 pb-2"
        style={{ paddingTop: 'max(12px, env(safe-area-inset-top, 0px))' }}
      >
        <Pressable onClick={onBack} className="flex h-9 w-9 items-center justify-center rounded-full" aria-label="返回">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Pressable>
        <h1 className="font-serif text-[17px] font-semibold tracking-wide">幻境引擎</h1>
      </header>

      <div className="flex min-h-0 flex-1 flex-col px-4 pt-5">
        <p className="mb-4 max-w-[20rem] text-[13px] leading-relaxed text-violet-200/65">
          横版异次元文游重做中。换装台可先把素体与服装层跑通。
        </p>

        <Pressable onClick={onEnterDressUp} className="block">
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/20 to-teal-500/10 p-4 text-left">
            <p className="text-[11px] tracking-wide text-teal-200/80">STUDIO</p>
            <h2 className="mt-1 font-serif text-[17px] font-semibold text-violet-50">换装台</h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-violet-200/60">
              上传素体与透明服装层，点击穿上即时预览叠层效果。
            </p>
          </div>
        </Pressable>
      </div>
    </div>
  )
}
