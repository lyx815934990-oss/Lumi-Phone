import { ElasticCapsuleSwitch } from '../../../components/ElasticCapsuleSwitch'

export function MemoryEngineSoftSwitch({
  on,
  onToggle,
  disabled,
  'aria-label': ariaLabel,
}: {
  on: boolean
  onToggle: () => void
  disabled?: boolean
  'aria-label'?: string
}) {
  return (
    <ElasticCapsuleSwitch
      checked={on}
      onToggle={onToggle}
      disabled={disabled}
      aria-label={ariaLabel}
      onColor="#111827"
      offColor="#f3f4f6"
      thumbClassName="shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
    />
  )
}
