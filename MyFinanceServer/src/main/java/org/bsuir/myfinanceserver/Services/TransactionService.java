package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.StatisticsDTO;
import org.bsuir.myfinanceserver.Entities.Family;
import org.bsuir.myfinanceserver.Entities.FamilyBudget;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Repository.ExpenseRepository;
import org.bsuir.myfinanceserver.Repository.FamilyBudgetRepository;
import org.bsuir.myfinanceserver.Repository.IncomeRepository;
import org.bsuir.myfinanceserver.Utils.SecurityUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;

@Service
public class TransactionService {

    @Autowired
    private IncomeRepository incomeRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private FamilyBudgetRepository familyBudgetRepository;

    @Autowired
    private SecurityUtil securityUtil;

    public StatisticsDTO getStatistics() {
        User currentUser = securityUtil.getCurrentUser();
        Family family = currentUser.getFamily();

        YearMonth currentMonth = YearMonth.now();
        LocalDate startDate = currentMonth.atDay(1);
        LocalDate endDate = currentMonth.atEndOfMonth();

        BigDecimal totalIncome;
        BigDecimal totalExpense;

        if (family != null) {
            int familyId = family.getId();
            totalIncome = incomeRepository.findAll().stream()
                    .filter(i -> i.getCategory().getCreatedBy().getFamily() != null 
                            && i.getCategory().getCreatedBy().getFamily().getId() == familyId
                            && !i.getDate().isBefore(startDate) && !i.getDate().isAfter(endDate))
                    .map(income -> income.getAmount())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            totalExpense = expenseRepository.findAll().stream()
                    .filter(e -> e.getCategory().getCreatedBy().getFamily() != null 
                            && e.getCategory().getCreatedBy().getFamily().getId() == familyId
                            && !e.getDate().isBefore(startDate) && !e.getDate().isAfter(endDate))
                    .map(expense -> expense.getAmount())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        } else {
            int userId = currentUser.getId();
            totalIncome = incomeRepository.findAll().stream()
                    .filter(i -> i.getCategory().getCreatedBy().getId() == userId
                            && !i.getDate().isBefore(startDate) && !i.getDate().isAfter(endDate))
                    .map(income -> income.getAmount())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            totalExpense = expenseRepository.findAll().stream()
                    .filter(e -> e.getCategory().getCreatedBy().getId() == userId
                            && !e.getDate().isBefore(startDate) && !e.getDate().isAfter(endDate))
                    .map(expense -> expense.getAmount())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }

        BigDecimal balance = totalIncome.subtract(totalExpense);

        BigDecimal budgetRemaining = BigDecimal.ZERO;
        BigDecimal plannedExpense = BigDecimal.ZERO;
        if (family != null) {
            FamilyBudget budget = familyBudgetRepository.findByFamily(family).orElse(null);
            if (budget != null) {
                // Используем targetExpense как планируемый расход, если он задан
                // Иначе используем targetIncome для обратной совместимости
                if (budget.getTargetExpense() != null) {
                    plannedExpense = budget.getTargetExpense();
                    budgetRemaining = budget.getTargetExpense().subtract(totalExpense);
                } else if (budget.getTargetIncome() != null) {
                    plannedExpense = budget.getTargetIncome();
                    budgetRemaining = budget.getTargetIncome().subtract(totalExpense);
                }
            }
        }

        return new StatisticsDTO(totalIncome, totalExpense, balance, budgetRemaining, plannedExpense);
    }
}

