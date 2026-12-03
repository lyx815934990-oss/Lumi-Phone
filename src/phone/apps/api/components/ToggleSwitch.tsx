import { ElasticCapsuleSwitch } from '../../../components/ElasticCapsuleSwitch'
import { apiTheme } from '../theme'

/** 关浅灰、开主题色；弹性拉长动效 */
export function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <ElasticCapsuleSwitch
      checked={checked}
      onChange={onChange}
      onColor={apiTheme.accent}
      offColor={apiTheme.borderStrong}
    />
  )
}
