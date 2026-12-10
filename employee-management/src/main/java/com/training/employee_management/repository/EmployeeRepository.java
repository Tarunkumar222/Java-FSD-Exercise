package com.training.employee_management.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.training.employee_management.model.Employee;

@Repository
public interface EmployeeRepository extends MongoRepository<Employee, Integer> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndEmployeeIdNot(
            String email, Integer employeeId);
}