import { ElasticCapsuleSwitch } from './ElasticCapsuleSwitch'

/** 微信系通用胶囊开关：默认关灰 / 开黑，弹性拉长动效 */
export function WxSwitch({
  on,
  onToggle,
  pending,
  disabled,
  'aria-label': ariaLabel,
  className,
  onColor = '#000000',
  offColor = '#cccccc',
  width,
  height,
  thumbSize,
  thumbInset,
}: {
  on: boolean
  onToggle: () => void
  pending?: boolean
  disabled?: boolean
  'aria-label'?: string
  className?: string
  onColor?: string
  offColor?: string
  width?: number
  height?: number
  thumbSize?: number
  thumbInset?: number
}) {
  return (
    <ElasticCapsuleSwitch
      checked={on}
      onToggle={onToggle}
      pending={pending}
      disabled={disabled}
      aria-label={ariaLabel}
      className={className}
      onColor={onColor}
      offColor={offColor}
      width={width}
      height={height}
      thumbSize={thumbSize}
      thumbInset={thumbInset}
    />
  )
}
