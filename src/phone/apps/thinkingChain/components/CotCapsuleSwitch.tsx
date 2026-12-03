import { ElasticCapsuleSwitch } from '../../../components/ElasticCapsuleSwitch'
import { cotTheme } from '../cotTheme'

export function CotCapsuleSwitch({
  checked,
  onChange,
  disabled,
  'aria-label': ariaLabel,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  disabled?: boolean
  'aria-label'?: string
}) {
  return (
    <ElasticCapsuleSwitch
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      aria-label={ariaLabel}
      width={38}
      height={22}
      thumbSize={18}
      thumbInset={2}
      onColor={cotTheme.gold}
      offColor="#D5CDBF"
    />
  )
}
