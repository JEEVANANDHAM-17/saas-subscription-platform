package com.saas.subscription.customer.customerservice;

import com.saas.subscription.customer.customerdto.CustomerCreationRequest;
import com.saas.subscription.customer.customerdto.CustomerUpdateRequest;
import com.saas.subscription.customer.customerrepository.CustomerRepository;
import com.saas.subscription.entity.CustomerTable;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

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

    public List<CustomerTable> getAllCustomers()
    {
        return customerRepository.findAll();
    }

    public CustomerTable getCustomer(long id)
    {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
    }

    public CustomerTable updateCustomer(long id, CustomerUpdateRequest request)
    {
        CustomerTable customer = getCustomer(id);
        boolean hasChanges = false;

        if (request.getCustomerName() != null) {
            customer.setCustomerName(request.getCustomerName());
            hasChanges = true;
        }
        if (request.getCustomerPhone() != null) {
            customer.setCustomerPhone(request.getCustomerPhone());
            hasChanges = true;
        }
        if (request.getCustomerBillingAddress() != null) {
            customer.setCustomerBillingAddress(request.getCustomerBillingAddress());
            hasChanges = true;
        }
        if (request.getCustomerStatus() != null) {
            customer.setCustomerStatus(request.getCustomerStatus());
            hasChanges = true;
        }
        // TODO: Rather this many if's try different efficient alternative, eg: mapStruct

        return hasChanges ? customerRepository.save(customer) : customer;
    }
}
