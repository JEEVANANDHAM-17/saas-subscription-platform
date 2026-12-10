package com.saas.subscription.customer.customerdto;

import com.saas.subscription.entity.CustomerTable;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CustomerUpdateRequest {

    @Pattern(regexp = ".*\\S.*", message = "must not be blank")
    @Size(max = 200)
    private String customerName;

    private Long customerPhone;

    @Size(max = 255)
    private String customerBillingAddress;

    private CustomerTable.CustomerStatusEnum customerStatus;
}
