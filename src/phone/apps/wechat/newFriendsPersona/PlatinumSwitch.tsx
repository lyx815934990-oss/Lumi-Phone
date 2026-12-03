import { ElasticCapsuleSwitch } from '../../../components/ElasticCapsuleSwitch'

/** 胶囊滑动开关：开启黑轨白钮，关闭浅灰轨白钮；弹性拉长动效 */
export function PlatinumSwitch({
  checked,
  onChange,
  className,
  disabled,
  'aria-label': ariaLabel,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  className?: string
  disabled?: boolean
  'aria-label'?: string
}) {
  return (
    <ElasticCapsuleSwitch
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      aria-label={ariaLabel}
      className={className}
      width={48}
      height={28}
      thumbSize={24}
      thumbInset={2}
      onColor="#000000"
      offColor="#e5e5e5"
      thumbClassName="shadow-md ring-1 ring-black/5"
      trackStyle={
        checked ? { boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.12)' } : undefined
      }
    />
  )
}
