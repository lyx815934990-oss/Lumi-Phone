import { ElasticCapsuleSwitch } from '../../../phone/components/ElasticCapsuleSwitch'

type Props = {
  checked: boolean
  onCheckedChange: (v: boolean) => void
  label?: string
  disabled?: boolean
}

/**
 * 主题胶囊开关 · 实色底板，避免玻璃透底发黑。
 * 注意：勿用 <label> 包住 <button>，否则点开关会「原生激活 + onClick」各触发一次，开关等于没动。
 */
export function CapsuleSwitch({ checked, onCheckedChange, label, disabled }: Props) {
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border border-[var(--sr-border)] bg-[var(--sr-panel)] px-3 py-2.5 ${
        disabled ? 'cursor-not-allowed opacity-55' : ''
      }`}
    >
      {label ? (
        <span className={`text-[13px] ${disabled ? 'text-[var(--sr-text-muted)]' : 'text-[var(--sr-text)]'}`}>
          {label}
        </span>
      ) : null}
      <ElasticCapsuleSwitch
        checked={checked}
        onChange={onCheckedChange}
        disabled={disabled}
        aria-label={label || undefined}
        width={44}
        height={24}
        thumbSize={20}
        thumbInset={2}
        onColor="var(--sr-gold)"
        offColor="var(--sr-border)"
        thumbColor="var(--sr-gold-on,#0f0f13)"
      />
    </div>
  )
}
