package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.CreateExpenseRequest;
import org.bsuir.myfinanceserver.DTO.ExpenseDTO;
import org.bsuir.myfinanceserver.Entities.Category;
import org.bsuir.myfinanceserver.Entities.Expense;
import org.bsuir.myfinanceserver.Entities.Family;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Repository.CategoryRepository;
import org.bsuir.myfinanceserver.Repository.ExpenseRepository;
import org.bsuir.myfinanceserver.Utils.SecurityUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private SecurityUtil securityUtil;

    @Transactional
    public ExpenseDTO createExpense(CreateExpenseRequest request) {
        User currentUser = securityUtil.getCurrentUser();
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // Проверяем, что категория принадлежит пользователю и имеет тип "expense"
        if (category.getCreatedBy() == null || category.getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to use this category");
        }
        if (!"expense".equals(category.getType())) {
            throw new RuntimeException("Category type must be 'expense'");
        }

        Expense expense = Expense.builder()
                .name(request.getName())
                .amount(request.getAmount())
                .date(request.getDate())
                .category(category)
                .build();

        expense = expenseRepository.save(expense);
        return convertToDTO(expense);
    }

    public List<ExpenseDTO> getAllExpenses() {
        User currentUser = securityUtil.getCurrentUser();
        int userId = currentUser.getId();

        List<Expense> allExpenses = expenseRepository.findAll();
        
        // Показываем только расходы пользователя (категории, созданные пользователем)
        List<Expense> expenses = allExpenses.stream()
                .filter(e -> e.getCategory() != null 
                        && e.getCategory().getCreatedBy() != null
                        && e.getCategory().getCreatedBy().getId() == userId)
                .collect(Collectors.toList());

        return expenses.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ExpenseDTO updateExpense(Integer expenseId, CreateExpenseRequest request) {
        User currentUser = securityUtil.getCurrentUser();
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        // Проверяем, что пользователь может редактировать этот расход (только свои расходы)
        if (expense.getCategory() == null || expense.getCategory().getCreatedBy() == null
                || expense.getCategory().getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to update this expense");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // Проверяем, что категория принадлежит пользователю и имеет тип "expense"
        if (category.getCreatedBy() == null || category.getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to use this category");
        }
        if (!"expense".equals(category.getType())) {
            throw new RuntimeException("Category type must be 'expense'");
        }

        expense.setName(request.getName());
        expense.setAmount(request.getAmount());
        expense.setDate(request.getDate());
        expense.setCategory(category);

        expense = expenseRepository.save(expense);
        return convertToDTO(expense);
    }

    @Transactional
    public void deleteExpense(Integer expenseId) {
        User currentUser = securityUtil.getCurrentUser();
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        // Проверяем, что пользователь может удалить этот расход (только свои расходы)
        if (expense.getCategory() == null || expense.getCategory().getCreatedBy() == null
                || expense.getCategory().getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to delete this expense");
        }

        expenseRepository.delete(expense);
    }

    private ExpenseDTO convertToDTO(Expense expense) {
        User owner = expense.getCategory().getCreatedBy();
        ExpenseDTO dto = new ExpenseDTO();
        dto.setId(expense.getId());
        dto.setName(expense.getName());
        dto.setAmount(expense.getAmount());
        dto.setDate(expense.getDate());
        dto.setCategoryId(expense.getCategory().getId());
        dto.setCategoryName(expense.getCategory().getName());
        dto.setOwnerLogin(owner.getLogin());
        if (owner.getUserInfo() != null) {
            dto.setOwnerFirstName(owner.getUserInfo().getFirstName());
            dto.setOwnerLastName(owner.getUserInfo().getLastName());
        }
        return dto;
    }
}

