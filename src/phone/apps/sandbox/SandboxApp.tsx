import { useState } from 'react'
import { DressUpStudio } from './dressUp'
import { SandboxHub } from './SandboxHub'

type View = 'hub' | 'dress-up'

/** 幻境引擎：换装台先行，横版文游后续接入。 */
export function SandboxApp({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<View>('hub')

  if (view === 'dress-up') {
    return <DressUpStudio onBack={() => setView('hub')} />
  }

  return <SandboxHub onBack={onBack} onEnterDressUp={() => setView('dress-up')} />
}
