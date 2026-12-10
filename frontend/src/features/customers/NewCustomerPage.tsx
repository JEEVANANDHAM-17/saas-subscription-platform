import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { FormProvider, useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { APP_NAME } from '@/config'
import { useCreateCustomer } from './api'
import { BackToCustomers } from './BackToCustomers'
import {
  customerCreateSchema,
  CustomerBillingAddressField,
  CustomerEmailField,
  CustomerNameField,
  CustomerPhoneField,
  CustomerStatusField,
  type CustomerCreateInput,
} from './customer-form'

export function NewCustomerPage() {
  const navigate = useNavigate()
  const createCustomer = useCreateCustomer()
  const form = useForm<CustomerCreateInput>({
    resolver: zodResolver(customerCreateSchema),
    defaultValues: {
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      customer_billing_address: '',
      customer_status: 'ACTIVE',
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    createCustomer.mutate(
      {
        customer_name: values.customer_name,
        customer_email: values.customer_email,
        customer_phone: values.customer_phone || undefined,
        customer_billing_address: values.customer_billing_address || undefined,
        customer_status: values.customer_status,
      },
      {
        onSuccess: (customer) => {
          toast.success(`Customer "${customer.customer_name}" created`)
          navigate(`/customers/${customer.customer_id}`)
        },
      },
    )
  })

  return (
    <>
      <title>{`New customer · ${APP_NAME}`}</title>
      <PageHeader eyebrow={<BackToCustomers />} title="New customer" description="Add the customer contact and billing details." />
      <FormProvider {...form}>
        <form noValidate onSubmit={onSubmit} className="max-w-3xl">
          <Card>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              {createCustomer.error && (
                <Alert variant="destructive" className="sm:col-span-2">
                  Couldn't create the customer. {createCustomer.error.message}
                </Alert>
              )}
              <CustomerNameField />
              <CustomerEmailField />
              <CustomerPhoneField />
              <CustomerStatusField />
              <CustomerBillingAddressField className="sm:col-span-2" />
            </CardContent>
            <CardFooter className="justify-end">
              <Link to="/customers" className={buttonVariants({ variant: 'outline' })}>Cancel</Link>
              <Button type="submit" disabled={createCustomer.isPending}>
                {createCustomer.isPending && <Loader2 className="animate-spin" />}
                Create customer
              </Button>
            </CardFooter>
          </Card>
        </form>
      </FormProvider>
    </>
  )
}
