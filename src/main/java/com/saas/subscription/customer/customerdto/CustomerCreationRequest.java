package com.saas.subscription.customer.customerdto;

import com.saas.subscription.entity.CustomerTable;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CustomerCreationRequest {

    @NotNull
    private String customerName;

    @NotNull
    private String customerEmail;

    private String customerPhone;

    private String customerBillingAddress;

    private CustomerTable.CustomerStatusEnum customerStatus = CustomerTable.CustomerStatusEnum.ACTIVE;
    // What happens if they payload send as a string?

}
