package com.turfpro.turf.controller;

import com.turfpro.turf.model.Coach;
import com.turfpro.turf.model.Expense;
import com.turfpro.turf.repository.CoachRepository;
import com.turfpro.turf.repository.ExpenseRepository;
import com.turfpro.turf.service.AccountingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AccountingController {

    private final AccountingService accountingService;
    private final ExpenseRepository expenseRepository;
    private final CoachRepository coachRepository;

    public AccountingController(
            AccountingService accountingService,
            ExpenseRepository expenseRepository,
            CoachRepository coachRepository
    ) {
        this.accountingService = accountingService;
        this.expenseRepository = expenseRepository;
        this.coachRepository = coachRepository;
    }

    @GetMapping("/accounting/summary")
    public Map<String, Object> getAccountingSummary(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate
    ) {
        LocalDate start = (startDate != null && !startDate.isBlank()) ? LocalDate.parse(startDate) : null;
        LocalDate end = (endDate != null && !endDate.isBlank()) ? LocalDate.parse(endDate) : null;
        return accountingService.getFinancialSummary(start, end);
    }

    @GetMapping("/expenses")
    public List<Expense> getExpenses() {
        return expenseRepository.findAllByOrderByExpenseDateDescIdDesc();
    }

    @PostMapping("/expenses")
    public Expense createExpense(@Valid @RequestBody Expense expense) {
        if (expense.getExpenseDate() == null) {
            expense.setExpenseDate(LocalDate.now());
        }
        return expenseRepository.save(expense);
    }

    @DeleteMapping("/expenses/{id}")
    public Map<String, String> deleteExpense(@PathVariable Long id) {
        expenseRepository.deleteById(id);
        return Map.of("status", "Deleted");
    }

    @PostMapping("/expenses/payroll/coaches")
    public List<Expense> recordMonthlyCoachPayroll() {
        List<Coach> coaches = coachRepository.findAll().stream().filter(Coach::isActive).toList();
        List<Expense> saved = new ArrayList<>();
        LocalDate today = LocalDate.now();
        String monthLabel = today.getMonth().name() + " " + today.getYear();
        for (Coach c : coaches) {
            if (c.getMonthlySalary() > 0) {
                Expense e = new Expense();
                e.setExpenseDate(today);
                e.setCategory("COACH_SALARY");
                e.setTitle("Coach Salary - " + c.getName() + " (" + monthLabel + ")");
                e.setAmount(c.getMonthlySalary());
                e.setPaymentMode("BANK_TRANSFER");
                e.setVendorOrPerson(c.getName());
                e.setNotes(c.getSport() + " Head Coach Monthly Payroll");
                saved.add(expenseRepository.save(e));
            }
        }
        return saved;
    }
}
