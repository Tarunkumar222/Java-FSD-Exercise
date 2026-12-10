
package com.training.employee_management.service;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.training.employee_management.dto.EmployeeRequest;
import com.training.employee_management.dto.EmployeeResponse;
import com.training.employee_management.model.Employee;
import com.training.employee_management.repository.EmployeeRepository;


@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    private static final Set<String> DEPARTMENTS = Set.of(
            "IT", "HR", "FINANCE", "MARKETING", "SALES", "OPERATIONS"
    );

    private static final Set<String> GENDERS = Set.of(
            "MALE", "FEMALE", "OTHER"
    );

    private static final Set<String> EMPLOYMENT_TYPES = Set.of(
            "FULL_TIME", "PART_TIME", "CONTRACT"
    );

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    // CREATE EMPLOYEE
    public EmployeeResponse createEmployee(EmployeeRequest request) {

        validateBusinessRules(request);
        checkDuplicates(request, null);

        Employee employee = new Employee();

        employee.setEmployeeId(generateEmployeeId());

        employee.setFirstName(normalize(request.getFirstName()));
        employee.setLastName(normalize(request.getLastName()));
        employee.setEmail(normalize(request.getEmail()));
        employee.setMobileNumber(normalize(request.getMobileNumber()));
        employee.setDateOfBirth(request.getDateOfBirth());
        employee.setGender(upper(request.getGender()));
        employee.setDepartment(upper(request.getDepartment()));
        employee.setDesignation(normalize(request.getDesignation()));
        employee.setSalary(request.getSalary());
        employee.setJoiningDate(request.getJoiningDate());
        employee.setEmploymentType(upper(request.getEmploymentType()));
        employee.setExperience(request.getExperience());

        employee.setSkills(request.getSkills() == null
                ? null : List.copyOf(request.getSkills()));

        employee.setPinCode(normalize(request.getPinCode()));
        employee.setAddress(normalize(request.getAddress()));

        Employee savedEmployee = employeeRepository.save(employee);

        return toResponse(savedEmployee);
    }

    // GET ALL EMPLOYEES
    public List<EmployeeResponse> getAllEmployees() {

        return employeeRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET EMPLOYEE BY ID
    public EmployeeResponse getEmployeeById(Integer employeeId) {

        Employee employee = findEmployee(employeeId);

        return toResponse(employee);
    }

    // UPDATE EMPLOYEE
    public EmployeeResponse updateEmployee(
            Integer employeeId,
            EmployeeRequest request) {

        Employee employee = findEmployee(employeeId);

        validateBusinessRules(request);
        checkDuplicates(request, employeeId);

        employee.setFirstName(normalize(request.getFirstName()));
        employee.setLastName(normalize(request.getLastName()));
        employee.setEmail(normalize(request.getEmail()));
        employee.setMobileNumber(normalize(request.getMobileNumber()));
        employee.setDateOfBirth(request.getDateOfBirth());
        employee.setGender(upper(request.getGender()));
        employee.setDepartment(upper(request.getDepartment()));
        employee.setDesignation(normalize(request.getDesignation()));
        employee.setSalary(request.getSalary());
        employee.setJoiningDate(request.getJoiningDate());
        employee.setEmploymentType(upper(request.getEmploymentType()));
        employee.setExperience(request.getExperience());

        employee.setSkills(request.getSkills() == null
                ? null : List.copyOf(request.getSkills()));

        employee.setPinCode(normalize(request.getPinCode()));
        employee.setAddress(normalize(request.getAddress()));

        Employee updatedEmployee = employeeRepository.save(employee);

        return toResponse(updatedEmployee);
    }

    // DELETE EMPLOYEE
    public void deleteEmployee(Integer employeeId) {

        Employee employee = findEmployee(employeeId);

        employeeRepository.delete(employee);
    }

    // GET EMPLOYEES BY DEPARTMENT
    public List<EmployeeResponse> getByDepartment(String department) {

        String value = upper(department);

        return employeeRepository.findAll()
                .stream()
                .filter(e -> value.equals(e.getDepartment()))
                .map(this::toResponse)
                .toList();
    }

    // GET EMPLOYEES BY EMPLOYMENT TYPE
    public List<EmployeeResponse> getByType(String type) {

        String value = upper(type);

        return employeeRepository.findAll()
                .stream()
                .filter(e -> value.equals(e.getEmploymentType()))
                .map(this::toResponse)
                .toList();
    }

    // FIND EMPLOYEE
    private Employee findEmployee(Integer employeeId) {

        return employeeRepository.findById(employeeId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Employee not found with ID: " + employeeId
                        )
                );
    }

    // GENERATE EMPLOYEE ID
    private Integer generateEmployeeId() {

        return employeeRepository.findAll()
                .stream()
                .map(Employee::getEmployeeId)
                .filter(id -> id != null)
                .max(Integer::compareTo)
                .orElse(0) + 1;
    }

    // BUSINESS VALIDATIONS
    private void validateBusinessRules(EmployeeRequest request) {

        if (request.getDateOfBirth() == null) {
            throw new IllegalArgumentException(
                    "Date of birth is required"
            );
        }

        if (request.getDateOfBirth().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Date of birth cannot be in the future"
            );
        }

        int age = Period.between(
                request.getDateOfBirth(),
                LocalDate.now()
        ).getYears();

        if (age < 18) {
            throw new IllegalArgumentException(
                    "Employee must be at least 18 years old"
            );
        }

        if (!DEPARTMENTS.contains(upper(request.getDepartment()))) {
            throw new IllegalArgumentException(
                    "Invalid department"
            );
        }

        if (!GENDERS.contains(upper(request.getGender()))) {
            throw new IllegalArgumentException(
                    "Invalid gender"
            );
        }

        if (!EMPLOYMENT_TYPES.contains(
                upper(request.getEmploymentType()))) {
            throw new IllegalArgumentException(
                    "Invalid employment type"
            );
        }

        if (request.getSalary() == null ||
                request.getSalary() <= 0) {
            throw new IllegalArgumentException(
                    "Salary must be greater than zero"
            );
        }

        if (request.getJoiningDate() == null) {
            throw new IllegalArgumentException(
                    "Joining date is required"
            );
        }

        if (request.getJoiningDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Joining date cannot be in the future"
            );
        }

        if (request.getExperience() == null ||
                request.getExperience() < 0) {
            throw new IllegalArgumentException(
                    "Experience cannot be negative"
            );
        }
    }

    // CHECK DUPLICATE EMAIL AND MOBILE NUMBER
    private void checkDuplicates(
            EmployeeRequest request,
            Integer employeeId) {

        String email = normalize(request.getEmail());
        String mobile = normalize(request.getMobileNumber());

        boolean duplicateEmail = employeeRepository
                .existsByEmailIgnoreCaseAndEmployeeIdNot(email, employeeId);

        if (duplicateEmail) {
            throw new IllegalArgumentException(
                    "Email already exists"
            );
        }

        boolean duplicateMobile = employeeRepository.findAll()
                .stream()
                .anyMatch(e ->
                        mobile != null &&
                        mobile.equals(e.getMobileNumber()) &&
                        !e.getEmployeeId().equals(employeeId)
                );

        if (duplicateMobile) {
            throw new IllegalArgumentException(
                    "Mobile number already exists"
            );
        }
    }

    // NORMALIZE TEXT
    private String normalize(String value) {

        return value == null ? null : value.trim();
    }

    // CONVERT TO UPPERCASE
    private String upper(String value) {

        return value == null
                ? ""
                : value.trim().toUpperCase(Locale.ROOT);
    }

    // CONVERT EMPLOYEE TO RESPONSE DTO
    private EmployeeResponse toResponse(Employee employee) {

        return new EmployeeResponse(
                employee.getEmployeeId(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getEmail(),
                employee.getMobileNumber(),
                employee.getDateOfBirth(),
                employee.getGender(),
                employee.getDepartment(),
                employee.getDesignation(),
                employee.getSalary(),
                employee.getJoiningDate(),
                employee.getEmploymentType(),
                employee.getExperience(),
                employee.getSkills(),
                employee.getPinCode(),
                employee.getAddress()
        );
    }
}