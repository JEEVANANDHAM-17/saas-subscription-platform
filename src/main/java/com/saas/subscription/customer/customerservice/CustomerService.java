package com.saas.subscription.customer.customerservice;

import com.saas.subscription.customer.customerdto.CustomerCreationRequest;
import com.saas.subscription.customer.customerrepository.CustomerRepository;
import com.saas.subscription.entity.CustomerTable;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerTable createCustomer(CustomerCreationRequest customerCreationRequest)
    {
        CustomerTable customerTable = CustomerTable.builder()
                .customerName(customerCreationRequest.getCustomerName())
                .customerEmail(customerCreationRequest.getCustomerEmail())
                .customerPhone(Long.getLong(customerCreationRequest.getCustomerPhone()))
                .customerBillingAddress(customerCreationRequest.getCustomerBillingAddress())
                .customerStatus(customerCreationRequest.getCustomerStatus())
                .build();

        return customerRepository.save(customerTable);

    }
}
