package com.saas.subscription.customer.customerdto;

import com.saas.subscription.entity.CustomerTable;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CustomerResponse {
    private final long customerId;
    private final String customerName;
    private final String customerEmail;
    private final String customerStatus;
    private final Long customerCreatedTime;
    private final String customerBillingAddress;

    public static CustomerResponse from(CustomerTable customer) {
        return CustomerResponse.builder()
                .customerId(customer.getCustomerID())
                .customerName(customer.getCustomerName())
                .customerEmail(customer.getCustomerEmail())
                .customerStatus(customer.getCustomerStatus().name())
                .customerCreatedTime(customer.getCustomerCreatedTime())
                .build();
    }

    public static CustomerResponse detailsFrom(CustomerTable customer) {
        return CustomerResponse.builder()
                .customerId(customer.getCustomerID())
                .customerName(customer.getCustomerName())
                .customerEmail(customer.getCustomerEmail())
                .customerStatus(customer.getCustomerStatus().name())
                .customerCreatedTime(customer.getCustomerCreatedTime())
                .customerBillingAddress(customer.getCustomerBillingAddress())
                .build();
    }
}