import { ElasticCapsuleSwitch } from '../../../components/ElasticCapsuleSwitch'

type Props = {
  checked: boolean
  onToggle: () => void
  disabled?: boolean
  className?: string
  /** classic：黑白；story：跟随剧情页 --sr-* 主题 */
  variant?: 'classic' | 'story'
}

/** 线下约会页统一胶囊滑块；弹性拉长动效 */
export function DatingCapsuleSwitch({
  checked,
  onToggle,
  disabled = false,
  className = '',
  variant = 'classic',
}: Props) {
  const onColor = variant === 'story' ? 'var(--sr-gold)' : '#262626'
  const offColor = variant === 'story' ? 'var(--sr-border)' : 'rgba(231, 229, 228, 0.9)'
  const thumbColor = variant === 'story' ? 'var(--sr-panel-elevated)' : '#ffffff'

  return (
    <ElasticCapsuleSwitch
      checked={checked}
      onToggle={onToggle}
      disabled={disabled}
      className={className}
      width={40}
      height={22}
      thumbSize={18}
      thumbInset={2}
      onColor={onColor}
      offColor={offColor}
      thumbColor={thumbColor}
      thumbClassName={
        variant === 'story'
          ? 'border border-[var(--sr-border)] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
          : 'border border-stone-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
      }
    />
  )
}
