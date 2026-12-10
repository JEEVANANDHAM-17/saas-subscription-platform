import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export const CUSTOMER_STATUSES = ['ACTIVE', 'INACTIVE'] as const
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number]

/** Customer JSON uses camelCase, matching CustomerTable and CustomerResponse. */
export interface Customer {
  customer_id: number
  customer_name: string
  customer_email: string
  customer_phone?: number | null
  customer_billing_address?: string | null
  customer_status: CustomerStatus
  customer_created_time?: number | null
  customer_last_update_time?: number | null
}

export interface CustomerCreateRequest {
  customer_name: string
  customer_email: string
  customer_phone?: string
  customer_billing_address?: string
  customer_status: CustomerStatus
}

/** PUT /customer/{id} accepts the path ID and only updates non-null fields. */
export interface CustomerUpdateRequest {
  customer_name?: string
  customer_phone?: number
  customer_billing_address?: string
  customer_status?: CustomerStatus
}

export const customerKeys = {
  list: ['customers'] as const,
  detail: (id: number) => ['customers', id] as const,
}

export function useCustomers() {
  return useQuery({
    queryKey: customerKeys.list,
    queryFn: () => api<Customer[]>('/customer'),
  })
}

export function useCustomer(id: number) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => api<Customer>(`/customer/${id}`),
  })
}

export function useCreateCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CustomerCreateRequest) => api<Customer>('/customer', { method: 'POST', body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.list, exact: true }),
  })
}

export function useUpdateCustomer(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CustomerUpdateRequest) => api<Customer>(`/customer/${id}`, { method: 'PUT', body }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: customerKeys.detail(id), exact: true }),
        queryClient.invalidateQueries({ queryKey: customerKeys.list, exact: true }),
      ])
    },
  })
}
