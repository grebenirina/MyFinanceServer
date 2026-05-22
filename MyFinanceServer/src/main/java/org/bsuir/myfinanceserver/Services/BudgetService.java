package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.BudgetDTO;
import org.bsuir.myfinanceserver.DTO.UpdateBudgetRequest;
import org.bsuir.myfinanceserver.Entities.Family;
import org.bsuir.myfinanceserver.Entities.FamilyBudget;
import org.bsuir.myfinanceserver.Entities.Income;
import org.bsuir.myfinanceserver.Entities.Expense;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Repository.FamilyBudgetRepository;
import org.bsuir.myfinanceserver.Repository.IncomeRepository;
import org.bsuir.myfinanceserver.Repository.ExpenseRepository;
import org.bsuir.myfinanceserver.Utils.SecurityUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BudgetService {

    @Autowired
    private FamilyBudgetRepository familyBudgetRepository;

    @Autowired
    private IncomeRepository incomeRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private SecurityUtil securityUtil;

    @Transactional
    public FamilyBudget createInitialBudget(Family family) {
        LocalDate today = LocalDate.now();
        YearMonth currentMonth = YearMonth.from(today);
        LocalDate startDate = currentMonth.atDay(1);
        LocalDate endDate = currentMonth.atEndOfMonth();

        String[] monthNames = {"Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
                "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"};
        String monthName = monthNames[currentMonth.getMonthValue() - 1];
        
        FamilyBudget budget = FamilyBudget.builder()
                .name("Бюджет на " + monthName + " " + currentMonth.getYear())
                .startDate(startDate)
                .endDate(endDate)
                .targetIncome(BigDecimal.ZERO)
                .targetExpense(BigDecimal.ZERO)
                .currentIncome(BigDecimal.ZERO)
                .currentExpense(BigDecimal.ZERO)
                .family(family)
                .build();

        return familyBudgetRepository.save(budget);
    }

    @Transactional
    public void checkAndCreateNextBudget(Family family) {
        List<FamilyBudget> budgets = familyBudgetRepository.findAll().stream()
                .filter(b -> b.getFamily() != null && b.getFamily().getId() == family.getId())
                .sorted((b1, b2) -> b2.getEndDate().compareTo(b1.getEndDate()))
                .collect(Collectors.toList());

        if (budgets.isEmpty()) {
            createInitialBudget(family);
            return;
        }

        FamilyBudget lastBudget = budgets.get(0);
        LocalDate today = LocalDate.now();
        LocalDate nextBudgetStart = lastBudget.getEndDate().plusDays(1);

        if (today.isAfter(lastBudget.getEndDate()) || today.isEqual(lastBudget.getEndDate())) {
            YearMonth nextMonth = YearMonth.from(nextBudgetStart);
            LocalDate nextStartDate = nextMonth.atDay(1);
            LocalDate nextEndDate = nextMonth.atEndOfMonth();

            String[] monthNames = {"Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
                    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"};
            String monthName = monthNames[nextMonth.getMonthValue() - 1];

            FamilyBudget newBudget = FamilyBudget.builder()
                    .name("Бюджет на " + monthName + " " + nextMonth.getYear())
                    .startDate(nextStartDate)
                    .endDate(nextEndDate)
                    .targetIncome(lastBudget.getTargetIncome())
                    .targetExpense(lastBudget.getTargetExpense())
                    .currentIncome(BigDecimal.ZERO)
                    .currentExpense(BigDecimal.ZERO)
                    .family(family)
                    .build();

            familyBudgetRepository.save(newBudget);
        }
    }

    public List<BudgetDTO> getAllBudgets() {
        User currentUser = securityUtil.getCurrentUser();
        Family family = currentUser.getFamily();

        if (family == null) {
            throw new RuntimeException("User is not a member of any family");
        }

        // Проверяем и создаем следующий бюджет если нужно
        checkAndCreateNextBudget(family);

        List<FamilyBudget> budgets = familyBudgetRepository.findAll().stream()
                .filter(b -> b.getFamily() != null && b.getFamily().getId() == family.getId())
                .sorted((b1, b2) -> b2.getStartDate().compareTo(b1.getStartDate()))
                .collect(Collectors.toList());

        // Обновляем текущие доходы и расходы для каждого бюджета
        for (FamilyBudget budget : budgets) {
            updateBudgetCurrentValues(budget);
        }

        return budgets.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public BudgetDTO updateCurrentBudget(UpdateBudgetRequest request) {
        User currentUser = securityUtil.getCurrentUser();
        Family family = currentUser.getFamily();

        if (family == null) {
            throw new RuntimeException("User is not a member of any family");
        }

        LocalDate today = LocalDate.now();
        FamilyBudget currentBudget = familyBudgetRepository.findAll().stream()
                .filter(b -> b.getFamily() != null && b.getFamily().getId() == family.getId())
                .filter(b -> !today.isBefore(b.getStartDate()) && !today.isAfter(b.getEndDate()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Current budget not found"));

        currentBudget.setName(request.getName());
        currentBudget.setTargetIncome(request.getTargetIncome());
        currentBudget.setTargetExpense(request.getTargetExpense());

        currentBudget = familyBudgetRepository.save(currentBudget);
        updateBudgetCurrentValues(currentBudget);

        return convertToDTO(currentBudget);
    }

    private void updateBudgetCurrentValues(FamilyBudget budget) {
        LocalDate startDate = budget.getStartDate();
        LocalDate endDate = budget.getEndDate();

        BigDecimal totalIncome = incomeRepository.findAll().stream()
                .filter(i -> {
                    if (i.getCategory() == null || i.getCategory().getCreatedBy() == null) {
                        return false;
                    }
                    User creator = i.getCategory().getCreatedBy();
                    return creator.getFamily() != null
                            && creator.getFamily().getId() == budget.getFamily().getId()
                            && !i.getDate().isBefore(startDate)
                            && !i.getDate().isAfter(endDate);
                })
                .map(Income::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalExpense = expenseRepository.findAll().stream()
                .filter(e -> {
                    if (e.getCategory() == null || e.getCategory().getCreatedBy() == null) {
                        return false;
                    }
                    User creator = e.getCategory().getCreatedBy();
                    return creator.getFamily() != null
                            && creator.getFamily().getId() == budget.getFamily().getId()
                            && !e.getDate().isBefore(startDate)
                            && !e.getDate().isAfter(endDate);
                })
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        budget.setCurrentIncome(totalIncome);
        budget.setCurrentExpense(totalExpense);
        familyBudgetRepository.save(budget);
    }

    private BudgetDTO convertToDTO(FamilyBudget budget) {
        BudgetDTO dto = new BudgetDTO();
        dto.setId(budget.getId());
        dto.setName(budget.getName());
        dto.setStartDate(budget.getStartDate());
        dto.setEndDate(budget.getEndDate());
        dto.setTargetIncome(budget.getTargetIncome());
        dto.setTargetExpense(budget.getTargetExpense());
        dto.setCurrentIncome(budget.getCurrentIncome());
        dto.setCurrentExpense(budget.getCurrentExpense());
        return dto;
    }
}

