import { ConfigButton } from '@/components/shell/ConfigButton'
import { InstallPWATopbarButton } from '@/components/pwa/InstallPWA'
import { AdminTopbarLink } from './AdminTopbarLink'

export function HomeTopbarActions() {
  return (
    <div className="flex items-center gap-2">
      <InstallPWATopbarButton />
      <ConfigButton />
      <AdminTopbarLink />
    </div>
  )
}
