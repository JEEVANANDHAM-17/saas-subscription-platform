import { useFormContext } from 'react-hook-form'
import { z } from 'zod'
import { Field } from '@/components/ui/field'
import { Input, Textarea } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { CUSTOMER_STATUSES, type Customer, type CustomerStatus } from './api'
import { customerStatusLabels } from './labels'

export const customerCreateSchema = z.object({
  customer_name: z.string().trim().min(1, 'Enter a customer name').max(200, 'Keep it under 200 characters'),
  customer_email: z.string().trim().email('Enter a valid email address').max(255, 'Keep it under 255 characters'),
  customer_phone: z.string().trim().max(15, 'Use up to 15 digits').regex(/^\d*$/, 'Use digits only'),
  customer_billing_address: z.string().trim().max(255, 'Keep it under 255 characters'),
  customer_status: z.enum(CUSTOMER_STATUSES),
})

export type CustomerCreateInput = z.input<typeof customerCreateSchema>

export function customerToEditValues(customer: Customer): CustomerCreateInput {
  return {
    customer_name: customer.customer_name,
    customer_email: customer.customer_email,
    customer_phone: customer.customer_phone == null ? '' : String(customer.customer_phone),
    customer_billing_address: customer.customer_billing_address ?? '',
    customer_status: customer.customer_status,
  }
}

export function CustomerNameField() {
  const { register, formState: { errors } } = useFormContext<CustomerCreateInput>()
  return (
    <Field label="Customer name" htmlFor="customer_name" required error={errors.customer_name?.message}>
      <Input
        id="customer_name"
        placeholder="Acme Studio"
        autoFocus
        aria-invalid={!!errors.customer_name}
        aria-describedby="customer_name-message"
        {...register('customer_name')}
      />
    </Field>
  )
}

export function CustomerEmailField({ disabled = false }: { disabled?: boolean }) {
  const { register, formState: { errors } } = useFormContext<CustomerCreateInput>()
  return (
    <Field label="Email" htmlFor="customer_email" required={!disabled} hint={disabled ? 'Email cannot be changed.' : undefined} error={disabled ? undefined : errors.customer_email?.message}>
      <Input
        id="customer_email"
        type="email"
        placeholder="billing@acme.com"
        readOnly={disabled}
        className={disabled ? 'read-only:bg-muted read-only:text-muted-foreground' : undefined}
        aria-invalid={!!errors.customer_email}
        aria-describedby="customer_email-message"
        {...register('customer_email')}
      />
    </Field>
  )
}

export function CustomerPhoneField() {
  const { register, formState: { errors } } = useFormContext<CustomerCreateInput>()
  return (
    <Field label="Phone" htmlFor="customer_phone" hint="Optional. Digits only, up to 15 digits." error={errors.customer_phone?.message}>
      <Input
        id="customer_phone"
        type="tel"
        inputMode="numeric"
        placeholder="9876543210"
        aria-invalid={!!errors.customer_phone}
        aria-describedby="customer_phone-message"
        {...register('customer_phone')}
      />
    </Field>
  )
}

export function CustomerBillingAddressField({ className }: { className?: string }) {
  const { register, formState: { errors } } = useFormContext<CustomerCreateInput>()
  return (
    <Field label="Billing address" htmlFor="customer_billing_address" hint="Optional. Up to 255 characters." error={errors.customer_billing_address?.message} className={className}>
      <Textarea
        id="customer_billing_address"
        rows={3}
        placeholder="Street, city, postal code"
        aria-invalid={!!errors.customer_billing_address}
        aria-describedby="customer_billing_address-message"
        {...register('customer_billing_address')}
      />
    </Field>
  )
}

export function CustomerStatusField() {
  const { register, formState: { errors } } = useFormContext<CustomerCreateInput>()
  return (
    <Field label="Status" htmlFor="customer_status" required error={errors.customer_status?.message}>
      <NativeSelect id="customer_status" aria-describedby="customer_status-message" {...register('customer_status')}>
        {CUSTOMER_STATUSES.map((status: CustomerStatus) => (
          <option key={status} value={status}>{customerStatusLabels[status]}</option>
        ))}
      </NativeSelect>
    </Field>
  )
}
