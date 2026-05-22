package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.CreateIncomeRequest;
import org.bsuir.myfinanceserver.DTO.IncomeDTO;
import org.bsuir.myfinanceserver.Entities.Category;
import org.bsuir.myfinanceserver.Entities.Family;
import org.bsuir.myfinanceserver.Entities.Income;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Repository.CategoryRepository;
import org.bsuir.myfinanceserver.Repository.IncomeRepository;
import org.bsuir.myfinanceserver.Utils.SecurityUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class IncomeService {

    @Autowired
    private IncomeRepository incomeRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private SecurityUtil securityUtil;

    @Transactional
    public IncomeDTO createIncome(CreateIncomeRequest request) {
        User currentUser = securityUtil.getCurrentUser();
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // Проверяем, что категория принадлежит пользователю и имеет тип "income"
        if (category.getCreatedBy() == null || category.getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to use this category");
        }
        if (!"income".equals(category.getType())) {
            throw new RuntimeException("Category type must be 'income'");
        }

        Income income = Income.builder()
                .name(request.getName())
                .amount(request.getAmount())
                .date(request.getDate())
                .category(category)
                .build();

        income = incomeRepository.save(income);
        return convertToDTO(income);
    }

    public List<IncomeDTO> getAllIncomes() {
        User currentUser = securityUtil.getCurrentUser();
        int userId = currentUser.getId();

        List<Income> allIncomes = incomeRepository.findAll();
        
        // Показываем только доходы пользователя (категории, созданные пользователем)
        List<Income> incomes = allIncomes.stream()
                .filter(i -> i.getCategory() != null 
                        && i.getCategory().getCreatedBy() != null
                        && i.getCategory().getCreatedBy().getId() == userId)
                .collect(Collectors.toList());

        return incomes.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public IncomeDTO updateIncome(Integer incomeId, CreateIncomeRequest request) {
        User currentUser = securityUtil.getCurrentUser();
        Income income = incomeRepository.findById(incomeId)
                .orElseThrow(() -> new RuntimeException("Income not found"));

        // Проверяем, что пользователь может редактировать этот доход (только свои доходы)
        if (income.getCategory() == null || income.getCategory().getCreatedBy() == null
                || income.getCategory().getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to update this income");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // Проверяем, что категория принадлежит пользователю и имеет тип "income"
        if (category.getCreatedBy() == null || category.getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to use this category");
        }
        if (!"income".equals(category.getType())) {
            throw new RuntimeException("Category type must be 'income'");
        }

        income.setName(request.getName());
        income.setAmount(request.getAmount());
        income.setDate(request.getDate());
        income.setCategory(category);

        income = incomeRepository.save(income);
        return convertToDTO(income);
    }

    @Transactional
    public void deleteIncome(Integer incomeId) {
        User currentUser = securityUtil.getCurrentUser();
        Income income = incomeRepository.findById(incomeId)
                .orElseThrow(() -> new RuntimeException("Income not found"));

        // Проверяем, что пользователь может удалить этот доход (только свои доходы)
        if (income.getCategory() == null || income.getCategory().getCreatedBy() == null
                || income.getCategory().getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to delete this income");
        }

        incomeRepository.delete(income);
    }

    private IncomeDTO convertToDTO(Income income) {
        User owner = income.getCategory().getCreatedBy();
        IncomeDTO dto = new IncomeDTO();
        dto.setId(income.getId());
        dto.setName(income.getName());
        dto.setAmount(income.getAmount());
        dto.setDate(income.getDate());
        dto.setCategoryId(income.getCategory().getId());
        dto.setCategoryName(income.getCategory().getName());
        dto.setOwnerLogin(owner.getLogin());
        if (owner.getUserInfo() != null) {
            dto.setOwnerFirstName(owner.getUserInfo().getFirstName());
            dto.setOwnerLastName(owner.getUserInfo().getLastName());
        }
        return dto;
    }
}

