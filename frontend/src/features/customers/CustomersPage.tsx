import { Search, UserRoundPlus, UsersRound, RotateCw } from 'lucide-react'
import { useMemo, type MouseEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { APP_NAME } from '@/config'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { CUSTOMER_STATUSES, useCustomers, type Customer, type CustomerStatus } from './api'
import { CustomerStatusBadge } from './CustomerStatusBadge'
import { customerStatusLabels } from './labels'

type StatusFilter = CustomerStatus | 'ALL'

export function CustomersPage() {
  const { data: customers, isPending, error, refetch, isRefetching } = useCustomers()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('status')
  const status: StatusFilter = CUSTOMER_STATUSES.includes(statusParam as CustomerStatus) ? statusParam as CustomerStatus : 'ALL'
  const query = searchParams.get('q') ?? ''

  const updateParam = (key: string, value: string) =>
    setSearchParams((params) => {
      if (value) params.set(key, value)
      else params.delete(key)
      return params
    }, { replace: true })

  const counts = useMemo(() => countByStatus(customers ?? []), [customers])
  const visibleCustomers = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return (customers ?? [])
      .filter((customer) => status === 'ALL' || customer.customer_status === status)
      .filter((customer) => !needle || `${customer.customer_name} ${customer.customer_email} ${customer.customer_id}`.toLowerCase().includes(needle))
      .sort((a, b) => b.customer_id - a.customer_id)
  }, [customers, status, query])

  const openCustomer = (event: MouseEvent, customer: Customer) => {
    if ((event.target as HTMLElement).closest('a')) return
    navigate(`/customers/${customer.customer_id}`)
  }

  return (
    <>
      <title>{`Customers · ${APP_NAME}`}</title>
      <PageHeader
        title="Customers"
        description="Manage the people and organizations using your subscriptions."
        actions={<Link to="/customers/new" className={buttonVariants()}><UserRoundPlus /> New customer</Link>}
      />

      {error ? (
        <Alert variant="destructive">
          <p>Couldn't load customers. {error.message}</p>
          <Button variant="outline" size="sm" className="mt-2 w-fit" onClick={() => refetch()} disabled={isRefetching}>
            <RotateCw className={cn(isRefetching && 'animate-spin')} /> Try again
          </Button>
        </Alert>
      ) : (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1">
              {(['ALL', ...CUSTOMER_STATUSES] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={status === value}
                  onClick={() => updateParam('status', value === 'ALL' ? '' : value)}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                    status === value && 'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground',
                  )}
                >
                  {value === 'ALL' ? 'All' : customerStatusLabels[value]}
                  <span className="text-xs tabular-nums opacity-70">{customers ? counts[value] : '–'}</span>
                </button>
              ))}
            </div>
            <div className="relative sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Search customers by name, email, or ID"
                placeholder="Search name, email, or ID"
                className="pl-9"
                value={query}
                onChange={(event) => updateParam('q', event.target.value)}
              />
            </div>
          </div>

          {isPending ? (
            <CustomersTableSkeleton />
          ) : !customers?.length ? (
            <EmptyState />
          ) : visibleCustomers.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-muted-foreground">
              No customers match these filters.{' '}
              <button type="button" className="font-medium text-primary hover:underline" onClick={() => setSearchParams({}, { replace: true })}>
                Clear filters
              </button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleCustomers.map((customer) => (
                  <TableRow key={customer.customer_id} onClick={(event) => openCustomer(event, customer)} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="max-w-72">
                      <Link to={`/customers/${customer.customer_id}`} className="font-medium hover:text-primary hover:underline">
                        {customer.customer_name}
                      </Link>
                      <div className="mt-0.5 font-mono text-xs text-muted-foreground">ID {customer.customer_id}</div>
                    </TableCell>
                    <TableCell className="max-w-64 truncate">{customer.customer_email}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{customer.customer_phone ?? '—'}</TableCell>
                    <TableCell><CustomerStatusBadge status={customer.customer_status} /></TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatCustomerTime(customer.customer_last_update_time ?? customer.customer_created_time)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      )}
    </>
  )
}

function countByStatus(customers: Customer[]): Record<StatusFilter, number> {
  const counts: Record<StatusFilter, number> = { ALL: customers.length, ACTIVE: 0, INACTIVE: 0 }
  for (const customer of customers) counts[customer.customer_status] += 1
  return counts
}

export function formatCustomerTime(value: number | null | undefined) {
  return value == null ? '—' : formatDateTime(new Date(value).toISOString())
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <UsersRound className="size-5" />
      </div>
      <h2 className="font-semibold">No customers yet</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">Add a customer to start managing their subscription details.</p>
      <Link to="/customers/new" className={cn(buttonVariants(), 'mt-5')}><UserRoundPlus /> Add your first customer</Link>
    </div>
  )
}

function CustomersTableSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading customers" className="divide-y">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex items-center gap-6 px-4 py-4">
          <div className="grid flex-1 gap-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-24" /></div>
          <Skeleton className="hidden h-4 w-36 sm:block" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      ))}
    </div>
  )
}
