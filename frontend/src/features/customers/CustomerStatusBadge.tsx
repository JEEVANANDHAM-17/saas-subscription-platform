import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { CustomerStatus } from './api'
import { customerStatusLabels } from './labels'

const styles: Record<CustomerStatus, { badge: string; dot: string }> = {
  ACTIVE: { badge: 'border-success/25 bg-success/10 text-success', dot: 'bg-success' },
  INACTIVE: { badge: 'border-border bg-muted text-muted-foreground', dot: 'bg-muted-foreground/60' },
}

export function CustomerStatusBadge({ status, className }: { status: CustomerStatus; className?: string }) {
  return (
    <Badge className={cn(styles[status].badge, className)}>
      <span className={cn('size-1.5 rounded-full', styles[status].dot)} aria-hidden="true" />
      {customerStatusLabels[status]}
    </Badge>
  )
}
