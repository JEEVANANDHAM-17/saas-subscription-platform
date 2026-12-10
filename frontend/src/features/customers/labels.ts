import type { CustomerStatus } from './api'

export const customerStatusLabels: Record<CustomerStatus, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
}
