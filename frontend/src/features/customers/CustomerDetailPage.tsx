import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { APP_NAME } from '@/config'
import { ApiError } from '@/lib/api'
import { useCustomer, useUpdateCustomer, type Customer, type CustomerUpdateRequest } from './api'
import { BackToCustomers } from './BackToCustomers'
import { CustomerStatusBadge } from './CustomerStatusBadge'
import {
  customerCreateSchema,
  customerToEditValues,
  CustomerBillingAddressField,
  CustomerEmailField,
  CustomerNameField,
  CustomerPhoneField,
  CustomerStatusField,
  type CustomerCreateInput,
} from './customer-form'
import { formatCustomerTime } from './CustomersPage'

export function CustomerDetailPage() {
  const customerId = Number(useParams().customerId)
  if (!Number.isInteger(customerId) || customerId <= 0) return <CustomerNotFound />
  return <CustomerDetail customerId={customerId} />
}

function CustomerDetail({ customerId }: { customerId: number }) {
  const { data: customer, error } = useCustomer(customerId)

  if (error instanceof ApiError && error.status === 404) return <CustomerNotFound />
  if (error) {
    return <><PageHeader eyebrow={<BackToCustomers />} title="Customer" /><Alert variant="destructive">Couldn't load this customer. {error.message}</Alert></>
  }
  if (!customer) return <CustomerDetailSkeleton />

  return (
    <>
      <title>{`${customer.customer_name} · Customers · ${APP_NAME}`}</title>
      <PageHeader
        eyebrow={<BackToCustomers />}
        title={<span className="flex flex-wrap items-center gap-3">{customer.customer_name}<CustomerStatusBadge status={customer.customer_status} /></span>}
        description={customer.customer_email}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <CustomerEditForm key={customer.customer_id} customer={customer} />
        <CustomerFacts customer={customer} />
      </div>
    </>
  )
}

function CustomerEditForm({ customer }: { customer: Customer }) {
  const updateCustomer = useUpdateCustomer(customer.customer_id)
  const form = useForm<CustomerCreateInput>({
    resolver: zodResolver(customerCreateSchema),
    defaultValues: customerToEditValues(customer),
  })
  const { isDirty, dirtyFields } = form.formState

  const onSubmit = form.handleSubmit((values) => {
    const body: CustomerUpdateRequest = {}
    if (dirtyFields.customer_name) body.customer_name = values.customer_name
    if (dirtyFields.customer_phone && values.customer_phone) body.customer_phone = Number(values.customer_phone)
    if (dirtyFields.customer_billing_address) body.customer_billing_address = values.customer_billing_address
    if (dirtyFields.customer_status) body.customer_status = values.customer_status

    updateCustomer.mutate(body, {
      onSuccess: () => {
        form.reset({
          ...values,
          // The API treats a null phone as "leave unchanged", so preserve the current value if cleared.
          customer_phone: values.customer_phone || (customer.customer_phone == null ? '' : String(customer.customer_phone)),
        })
        toast.success('Customer saved')
      },
    })
  })

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={onSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Edit customer</CardTitle>
            <CardDescription>Update the fields you want to change. Email is fixed after creation.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            {updateCustomer.error && <Alert variant="destructive" className="sm:col-span-2">Couldn't save the customer. {updateCustomer.error.message}</Alert>}
            <CustomerNameField />
            <CustomerEmailField disabled />
            <CustomerPhoneField />
            <CustomerStatusField />
            <CustomerBillingAddressField className="sm:col-span-2" />
          </CardContent>
          <CardFooter className="justify-end">
            <Button type="button" variant="outline" disabled={!isDirty || updateCustomer.isPending} onClick={() => form.reset(customerToEditValues(customer))}>
              Discard changes
            </Button>
            <Button type="submit" disabled={!isDirty || updateCustomer.isPending}>
              {updateCustomer.isPending && <Loader2 className="animate-spin" />}
              Save changes
            </Button>
          </CardFooter>
        </Card>
      </form>
    </FormProvider>
  )
}

function CustomerFacts({ customer }: { customer: Customer }) {
  return (
    <Card>
      <CardHeader><CardTitle>Details</CardTitle></CardHeader>
      <CardContent>
        <dl className="grid gap-4 text-sm">
          <Fact label="Customer ID">{customer.customer_id}</Fact>
          <Fact label="Email">{customer.customer_email}</Fact>
          <Fact label="Phone">{customer.customer_phone ?? '—'}</Fact>
          <Fact label="Created">{formatCustomerTime(customer.customer_created_time)}</Fact>
          <Fact label="Last updated">{formatCustomerTime(customer.customer_last_update_time)}</Fact>
        </dl>
        {customer.customer_billing_address && (
          <div className="mt-5 border-t pt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Billing address</p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{customer.customer_billing_address}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return <div className="flex items-baseline justify-between gap-4"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-medium tabular-nums">{children}</dd></div>
}

function CustomerNotFound() {
  return (
    <>
      <title>{`Customer not found · ${APP_NAME}`}</title>
      <Card className="mx-auto mt-10 max-w-md text-center">
        <CardContent className="py-10">
          <h1 className="text-lg font-semibold">Customer not found</h1>
          <p className="mt-1 text-sm text-muted-foreground">The customer may have been removed, or the link may be wrong.</p>
          <Link to="/customers" className={buttonVariants({ variant: 'outline', className: 'mt-5' })}>Back to customers</Link>
        </CardContent>
      </Card>
    </>
  )
}

function CustomerDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading customer">
      <Skeleton className="mb-4 h-4 w-28" />
      <Skeleton className="mb-2 h-8 w-64" />
      <Skeleton className="mb-6 h-4 w-48" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  )
}
