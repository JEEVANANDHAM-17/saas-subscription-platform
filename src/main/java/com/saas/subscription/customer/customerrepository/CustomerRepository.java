package com.saas.subscription.customer.customerrepository;

import com.saas.subscription.entity.CustomerTable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<CustomerTable, Long> {
}
