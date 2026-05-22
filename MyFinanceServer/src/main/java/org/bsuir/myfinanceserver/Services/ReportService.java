package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.CategoryReportDTO;
import org.bsuir.myfinanceserver.DTO.ReportDTO;
import org.bsuir.myfinanceserver.Entities.Expense;
import org.bsuir.myfinanceserver.Entities.Family;
import org.bsuir.myfinanceserver.Entities.Income;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Repository.ExpenseRepository;
import org.bsuir.myfinanceserver.Repository.IncomeRepository;
import org.bsuir.myfinanceserver.Utils.SecurityUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReportService {

    @Autowired
    private IncomeRepository incomeRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private SecurityUtil securityUtil;

    public ReportDTO generateReport(LocalDate startDate, LocalDate endDate) {
        User currentUser = securityUtil.getCurrentUser();
        Family family = currentUser.getFamily();
        
        // Если у пользователя нет семьи, работаем с его собственными транзакциями
        // (семья из одного человека)
        int userId = currentUser.getId();

        // Вычисляем предыдущий период (такой же по длительности)
        long daysBetween = ChronoUnit.DAYS.between(startDate, endDate);
        LocalDate previousStartDate = startDate.minusDays(daysBetween + 1);
        LocalDate previousEndDate = startDate.minusDays(1);

        // Текущий период
        BigDecimal totalIncome = calculateTotalIncome(userId, family, startDate, endDate);
        BigDecimal totalExpense = calculateTotalExpense(userId, family, startDate, endDate);
        List<CategoryReportDTO> incomeByCategory = calculateIncomeByCategory(userId, family, startDate, endDate, totalIncome);
        List<CategoryReportDTO> expenseByCategory = calculateExpenseByCategory(userId, family, startDate, endDate, totalExpense);
        
        // Предыдущий период
        BigDecimal previousPeriodIncome = calculateTotalIncome(userId, family, previousStartDate, previousEndDate);
        BigDecimal previousPeriodExpense = calculateTotalExpense(userId, family, previousStartDate, previousEndDate);

        BigDecimal balance = totalIncome.subtract(totalExpense);
        BigDecimal previousPeriodBalance = previousPeriodIncome.subtract(previousPeriodExpense);

        return new ReportDTO(
                startDate,
                endDate,
                totalIncome,
                totalExpense,
                balance,
                previousPeriodIncome,
                previousPeriodExpense,
                previousPeriodBalance,
                incomeByCategory,
                expenseByCategory
        );
    }

    private BigDecimal calculateTotalIncome(int userId, Family family, LocalDate startDate, LocalDate endDate) {
        if (family != null) {
            int familyId = family.getId();
            return incomeRepository.findAll().stream()
                    .filter(i -> i.getCategory().getCreatedBy().getFamily() != null
                            && i.getCategory().getCreatedBy().getFamily().getId() == familyId
                            && !i.getDate().isBefore(startDate) && !i.getDate().isAfter(endDate))
                    .map(Income::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        } else {
            // Семья из одного человека - фильтруем по userId
            return incomeRepository.findAll().stream()
                    .filter(i -> i.getCategory().getCreatedBy().getId() == userId
                            && !i.getDate().isBefore(startDate) && !i.getDate().isAfter(endDate))
                    .map(Income::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }
    }

    private BigDecimal calculateTotalExpense(int userId, Family family, LocalDate startDate, LocalDate endDate) {
        if (family != null) {
            int familyId = family.getId();
            return expenseRepository.findAll().stream()
                    .filter(e -> e.getCategory().getCreatedBy().getFamily() != null
                            && e.getCategory().getCreatedBy().getFamily().getId() == familyId
                            && !e.getDate().isBefore(startDate) && !e.getDate().isAfter(endDate))
                    .map(Expense::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        } else {
            // Семья из одного человека - фильтруем по userId
            return expenseRepository.findAll().stream()
                    .filter(e -> e.getCategory().getCreatedBy().getId() == userId
                            && !e.getDate().isBefore(startDate) && !e.getDate().isAfter(endDate))
                    .map(Expense::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }
    }

    private List<CategoryReportDTO> calculateIncomeByCategory(int userId, Family family, LocalDate startDate, LocalDate endDate, BigDecimal totalIncome) {
        Map<Integer, List<Income>> incomeByCategory;
        
        if (family != null) {
            int familyId = family.getId();
            incomeByCategory = incomeRepository.findAll().stream()
                    .filter(i -> i.getCategory().getCreatedBy().getFamily() != null
                            && i.getCategory().getCreatedBy().getFamily().getId() == familyId
                            && !i.getDate().isBefore(startDate) && !i.getDate().isAfter(endDate))
                    .collect(Collectors.groupingBy(i -> i.getCategory().getId()));
        } else {
            incomeByCategory = incomeRepository.findAll().stream()
                    .filter(i -> i.getCategory().getCreatedBy().getId() == userId
                            && !i.getDate().isBefore(startDate) && !i.getDate().isAfter(endDate))
                    .collect(Collectors.groupingBy(i -> i.getCategory().getId()));
        }

        return incomeByCategory.entrySet().stream()
                .map(entry -> {
                    List<Income> incomes = entry.getValue();
                    BigDecimal totalAmount = incomes.stream()
                            .map(Income::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    double percentage = totalIncome.compareTo(BigDecimal.ZERO) > 0
                            ? totalAmount.divide(totalIncome, 4, RoundingMode.HALF_UP)
                                    .multiply(BigDecimal.valueOf(100))
                                    .doubleValue()
                            : 0.0;

                    return new CategoryReportDTO(
                            entry.getKey(),
                            incomes.get(0).getCategory().getName(),
                            totalAmount,
                            (long) incomes.size(),
                            percentage
                    );
                })
                .sorted(Comparator.comparing(CategoryReportDTO::getTotalAmount).reversed())
                .collect(Collectors.toList());
    }

    private List<CategoryReportDTO> calculateExpenseByCategory(int userId, Family family, LocalDate startDate, LocalDate endDate, BigDecimal totalExpense) {
        Map<Integer, List<Expense>> expenseByCategory;
        
        if (family != null) {
            int familyId = family.getId();
            expenseByCategory = expenseRepository.findAll().stream()
                    .filter(e -> e.getCategory().getCreatedBy().getFamily() != null
                            && e.getCategory().getCreatedBy().getFamily().getId() == familyId
                            && !e.getDate().isBefore(startDate) && !e.getDate().isAfter(endDate))
                    .collect(Collectors.groupingBy(e -> e.getCategory().getId()));
        } else {
            expenseByCategory = expenseRepository.findAll().stream()
                    .filter(e -> e.getCategory().getCreatedBy().getId() == userId
                            && !e.getDate().isBefore(startDate) && !e.getDate().isAfter(endDate))
                    .collect(Collectors.groupingBy(e -> e.getCategory().getId()));
        }

        return expenseByCategory.entrySet().stream()
                .map(entry -> {
                    List<Expense> expenses = entry.getValue();
                    BigDecimal totalAmount = expenses.stream()
                            .map(Expense::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    double percentage = totalExpense.compareTo(BigDecimal.ZERO) > 0
                            ? totalAmount.divide(totalExpense, 4, RoundingMode.HALF_UP)
                                    .multiply(BigDecimal.valueOf(100))
                                    .doubleValue()
                            : 0.0;

                    return new CategoryReportDTO(
                            entry.getKey(),
                            expenses.get(0).getCategory().getName(),
                            totalAmount,
                            (long) expenses.size(),
                            percentage
                    );
                })
                .sorted(Comparator.comparing(CategoryReportDTO::getTotalAmount).reversed())
                .collect(Collectors.toList());
    }
}
