package com.saas.subscription.customer.customercontroller;

import com.saas.subscription.customer.customerdto.CustomerCreationRequest;
import com.saas.subscription.customer.customerdto.CustomerResponse;
import com.saas.subscription.customer.customerdto.CustomerUpdateRequest;
import com.saas.subscription.customer.customerservice.CustomerService;
import com.saas.subscription.entity.CustomerTable;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping("/customer")
    public ResponseEntity<CustomerResponse> createCustomer(@Validated @RequestBody CustomerCreationRequest cutomerCreationRequest)
    {
        CustomerTable customerTable = customerService.createCustomer(cutomerCreationRequest);

        return ResponseEntity.ok(CustomerResponse.from(customerTable));
    }

    @GetMapping("/customer")
    public List<CustomerTable> getAllCustomers()
    {
        return customerService.getAllCustomers();
    }

    @GetMapping("/customer/{id}")
    public CustomerTable getCustomer(@PathVariable("id") long id)
    {
        return customerService.getCustomer(id);
    }

    @PutMapping("/customer/{id}")
    public ResponseEntity<CustomerResponse> updateCustomer(
            @PathVariable("id") long id,
            @Validated @RequestBody CustomerUpdateRequest request)
    {
        CustomerTable customer = customerService.updateCustomer(id, request);
        return ResponseEntity.ok(CustomerResponse.detailsFrom(customer));
    }
}
