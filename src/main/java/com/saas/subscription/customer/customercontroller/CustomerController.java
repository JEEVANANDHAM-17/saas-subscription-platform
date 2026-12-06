package com.saas.subscription.customer.customercontroller;

import com.saas.subscription.customer.customerdto.CustomerCreationRequest;
import com.saas.subscription.customer.customerdto.CustomerResponse;
import com.saas.subscription.customer.customerservice.CustomerService;
import com.saas.subscription.entity.CustomerTable;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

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
}
