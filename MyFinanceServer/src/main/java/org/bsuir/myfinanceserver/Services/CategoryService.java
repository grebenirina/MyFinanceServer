package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.CategoryDTO;
import org.bsuir.myfinanceserver.DTO.CreateCategoryRequest;
import org.bsuir.myfinanceserver.Entities.Category;
import org.bsuir.myfinanceserver.Entities.Family;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Repository.CategoryRepository;
import org.bsuir.myfinanceserver.Utils.SecurityUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private SecurityUtil securityUtil;

    @Transactional
    public CategoryDTO createCategory(CreateCategoryRequest request) {
        User currentUser = securityUtil.getCurrentUser();

        if (!request.getType().equals("expense") && !request.getType().equals("income")) {
            throw new RuntimeException("Invalid category type. Must be 'expense' or 'income'");
        }

        Category category = Category.builder()
                .name(request.getName())
                .type(request.getType())
                .createdBy(currentUser)
                .build();

        category = categoryRepository.save(category);
        return convertToDTO(category);
    }

    public List<CategoryDTO> getAllCategories() {
        User currentUser = securityUtil.getCurrentUser();
        int userId = currentUser.getId();

        List<Category> allCategories = categoryRepository.findAll();

        List<Category> categories = allCategories.stream()
                .filter(c -> c.getCreatedBy().getId() == userId)
                .collect(Collectors.toList());

        return categories.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public CategoryDTO updateCategory(Integer categoryId, CreateCategoryRequest request) {
        User currentUser = securityUtil.getCurrentUser();
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // Проверяем, что пользователь может редактировать эту категорию (только свои категории)
        if (category.getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to update this category");
        }

        if (!request.getType().equals("expense") && !request.getType().equals("income")) {
            throw new RuntimeException("Invalid category type. Must be 'expense' or 'income'");
        }

        category.setName(request.getName());
        category.setType(request.getType());

        category = categoryRepository.save(category);
        return convertToDTO(category);
    }

    @Transactional
    public void deleteCategory(Integer categoryId) {
        User currentUser = securityUtil.getCurrentUser();
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // Проверяем, что пользователь может удалить эту категорию (только свои категории)
        if (category.getCreatedBy().getId() != currentUser.getId()) {
            throw new RuntimeException("You don't have permission to delete this category");
        }

        categoryRepository.delete(category);
    }

    private CategoryDTO convertToDTO(Category category) {
        User owner = category.getCreatedBy();
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getId());
        dto.setName(category.getName());
        dto.setType(category.getType());
        dto.setOwnerLogin(owner.getLogin());
        if (owner.getUserInfo() != null) {
            dto.setOwnerFirstName(owner.getUserInfo().getFirstName());
            dto.setOwnerLastName(owner.getUserInfo().getLastName());
        }
        return dto;
    }
}

