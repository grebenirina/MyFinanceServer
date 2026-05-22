package org.bsuir.myfinanceserver.Controllers;

import org.bsuir.myfinanceserver.DTO.*;
import org.bsuir.myfinanceserver.Services.ExpenseService;
import org.bsuir.myfinanceserver.Services.IncomeService;
import org.bsuir.myfinanceserver.Services.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    @Autowired
    private ExpenseService expenseService;

    @Autowired
    private IncomeService incomeService;

    @Autowired
    private TransactionService transactionService;

    @PostMapping("/expense")
    public ResponseEntity<ExpenseDTO> createExpense(@RequestBody CreateExpenseRequest request) {
        ExpenseDTO expense = expenseService.createExpense(request);
        return ResponseEntity.ok(expense);
    }

    @PostMapping("/income")
    public ResponseEntity<IncomeDTO> createIncome(@RequestBody CreateIncomeRequest request) {
        IncomeDTO income = incomeService.createIncome(request);
        return ResponseEntity.ok(income);
    }

    @GetMapping("/expenses")
    public ResponseEntity<List<ExpenseDTO>> getAllExpenses() {
        List<ExpenseDTO> expenses = expenseService.getAllExpenses();
        return ResponseEntity.ok(expenses);
    }

    @GetMapping("/incomes")
    public ResponseEntity<List<IncomeDTO>> getAllIncomes() {
        List<IncomeDTO> incomes = incomeService.getAllIncomes();
        return ResponseEntity.ok(incomes);
    }

    @GetMapping("/statistics")
    public ResponseEntity<StatisticsDTO> getStatistics() {
        StatisticsDTO statistics = transactionService.getStatistics();
        return ResponseEntity.ok(statistics);
    }

    @DeleteMapping("/income/{id}")
    public ResponseEntity<Void> deleteIncome(@PathVariable Integer id) {
        incomeService.deleteIncome(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/expense/{id}")
    public ResponseEntity<ExpenseDTO> updateExpense(@PathVariable Integer id, @RequestBody CreateExpenseRequest request) {
        ExpenseDTO expense = expenseService.updateExpense(id, request);
        return ResponseEntity.ok(expense);
    }

    @DeleteMapping("/expense/{id}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Integer id) {
        expenseService.deleteExpense(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/income/{id}")
    public ResponseEntity<IncomeDTO> updateIncome(@PathVariable Integer id, @RequestBody CreateIncomeRequest request) {
        IncomeDTO income = incomeService.updateIncome(id, request);
        return ResponseEntity.ok(income);
    }
}


