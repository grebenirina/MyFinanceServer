package org.bsuir.myfinanceserver.Controllers;

import org.bsuir.myfinanceserver.DTO.BudgetDTO;
import org.bsuir.myfinanceserver.DTO.UpdateBudgetRequest;
import org.bsuir.myfinanceserver.Services.BudgetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@CrossOrigin(origins = "http://localhost:5173")
public class BudgetController {

    @Autowired
    private BudgetService budgetService;

    @GetMapping
    public ResponseEntity<List<BudgetDTO>> getAllBudgets() {
        List<BudgetDTO> budgets = budgetService.getAllBudgets();
        return ResponseEntity.ok(budgets);
    }

    @PutMapping("/current")
    public ResponseEntity<BudgetDTO> updateCurrentBudget(@RequestBody UpdateBudgetRequest request) {
        BudgetDTO budget = budgetService.updateCurrentBudget(request);
        return ResponseEntity.ok(budget);
    }
}

