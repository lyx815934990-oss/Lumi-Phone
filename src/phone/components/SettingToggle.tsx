import { ElasticCapsuleSwitch } from './ElasticCapsuleSwitch'

type Props = {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  description?: string
  disabled?: boolean
}

/** 极简开关，与主题色协调；弹性拉长动效 */
export function SettingToggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: Props) {
  return (
    <div
      className="flex items-start justify-between gap-3 rounded-[14px] border px-3 py-2.5"
      style={{
        borderColor: 'var(--phone-border)',
        background: 'var(--phone-surface)',
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium" style={{ color: 'var(--phone-text)' }}>
          {label}
        </p>
        {description ? (
          <p className="mt-0.5 text-[11px] leading-snug" style={{ color: 'var(--phone-text-muted)' }}>
            {description}
          </p>
        ) : null}
      </div>
      <ElasticCapsuleSwitch
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-label={label}
        className="mt-0.5"
        width={48}
        height={28}
        thumbSize={24}
        thumbInset={2}
        onColor="var(--phone-text)"
        offColor="var(--phone-surface-muted)"
        thumbColor="var(--phone-surface)"
        trackStyle={{ boxShadow: 'inset 0 0 0 1px var(--phone-border)' }}
      />
    </div>
  )
}
