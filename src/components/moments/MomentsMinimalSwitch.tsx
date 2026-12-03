import { ElasticCapsuleSwitch } from '../../phone/components/ElasticCapsuleSwitch'

type Props = {
  checked: boolean
  onChange: (next: boolean) => void
  label?: string
}

export function MomentsMinimalSwitch({ checked, onChange, label }: Props) {
  return (
    <ElasticCapsuleSwitch
      checked={checked}
      onChange={onChange}
      aria-label={label}
      width={48}
      height={28}
      thumbSize={24}
      thumbInset={2}
      onColor="#1C1C1E"
      offColor="#e5e7eb"
    />
  )
}
