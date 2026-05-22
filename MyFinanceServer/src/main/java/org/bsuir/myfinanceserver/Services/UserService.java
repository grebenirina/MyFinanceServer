package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.CreateUserRequest;
import org.bsuir.myfinanceserver.DTO.UpdateUserRequest;
import org.bsuir.myfinanceserver.DTO.UserDTO;
import org.bsuir.myfinanceserver.Entities.Role;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Entities.UserInfo;
import org.bsuir.myfinanceserver.Repository.RoleRepository;
import org.bsuir.myfinanceserver.Repository.UserRepository;
import org.bsuir.myfinanceserver.Utils.SecurityUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private SecurityUtil securityUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public boolean isAdmin() {
        User currentUser = securityUtil.getCurrentUser();
        return currentUser.getRole() != null && currentUser.getRole().getId() == 1;
    }

    public List<UserDTO> getAllUsers(String filter, String search) {
        if (!isAdmin()) {
            throw new RuntimeException("Access denied. Admin role required.");
        }

        List<User> users = userRepository.findAll();

        // Фильтрация по статусу семьи
        if ("has_family".equals(filter)) {
            users = users.stream()
                    .filter(u -> u.getFamily() != null)
                    .collect(Collectors.toList());
        } else if ("no_family".equals(filter)) {
            users = users.stream()
                    .filter(u -> u.getFamily() == null)
                    .collect(Collectors.toList());
        }

        // Поиск по логину
        if (search != null && !search.trim().isEmpty()) {
            String searchLower = search.toLowerCase().trim();
            users = users.stream()
                    .filter(u -> u.getLogin() != null && u.getLogin().toLowerCase().contains(searchLower))
                    .collect(Collectors.toList());
        }

        return users.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDTO createUser(CreateUserRequest request) {
        if (!isAdmin()) {
            throw new RuntimeException("Access denied. Admin role required.");
        }

        if (userRepository.existsByLogin(request.getLogin())) {
            throw new RuntimeException("User with this login already exists");
        }

        Role role = roleRepository.findById(request.getRoleId() != null ? request.getRoleId() : 2)
                .orElseThrow(() -> new RuntimeException("Role not found"));

        UserInfo userInfo = UserInfo.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .build();

        User user = User.builder()
                .login(request.getLogin())
                .password(passwordEncoder.encode(request.getPassword()))
                .head(false)
                .userInfo(userInfo)
                .role(role)
                .build();

        user = userRepository.save(user);
        return convertToDTO(user);
    }

    @Transactional
    public UserDTO updateUser(Integer userId, UpdateUserRequest request) {
        if (!isAdmin()) {
            throw new RuntimeException("Access denied. Admin role required.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Проверка на дубликат логина (если меняем логин)
        if (request.getLogin() != null && !request.getLogin().equals(user.getLogin())) {
            if (userRepository.existsByLogin(request.getLogin())) {
                throw new RuntimeException("User with this login already exists");
            }
            user.setLogin(request.getLogin());
        }

        // Обновление персональной информации
        if (user.getUserInfo() == null) {
            user.setUserInfo(UserInfo.builder().build());
        }

        if (request.getFirstName() != null) {
            user.getUserInfo().setFirstName(request.getFirstName());
        }

        if (request.getLastName() != null) {
            user.getUserInfo().setLastName(request.getLastName());
        }

        // Обновление дополнительных полей
        if (request.getPhoneNumber() != null) {
            user.getUserInfo().setPhoneNumber(request.getPhoneNumber());
        }

        if (request.getAddress() != null) {
            user.getUserInfo().setAddress(request.getAddress());
        }

        if (request.getGender() != null) {
            user.getUserInfo().setGender(request.getGender());
        }

        if (request.getBirthDate() != null) {
            user.getUserInfo().setBirthDate(request.getBirthDate());
        }

        // Обновление пароля (если указан)
        if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        // Обновление роли (если указана)
        if (request.getRoleId() != null) {
            Role role = roleRepository.findById(request.getRoleId())
                    .orElseThrow(() -> new RuntimeException("Role not found"));
            user.setRole(role);
        }

        user = userRepository.save(user);
        return convertToDTO(user);
    }

    @Transactional
    public void deleteUser(Integer userId) {
        if (!isAdmin()) {
            throw new RuntimeException("Access denied. Admin role required.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Нельзя удалить самого себя
        User currentUser = securityUtil.getCurrentUser();
        if (user.getId() == currentUser.getId()) {
            throw new RuntimeException("Cannot delete yourself");
        }

        userRepository.delete(user);
    }

    public UserDTO getUserById(Integer userId) {
        if (!isAdmin()) {
            throw new RuntimeException("Access denied. Admin role required.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return convertToDTO(user);
    }

    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setLogin(user.getLogin());
        dto.setRoleId(user.getRole() != null ? user.getRole().getId() : null);
        dto.setRoleName(user.getRole() != null ? user.getRole().getName() : null);

        if (user.getUserInfo() != null) {
            dto.setFirstName(user.getUserInfo().getFirstName());
            dto.setLastName(user.getUserInfo().getLastName());
            dto.setPhoneNumber(user.getUserInfo().getPhoneNumber());
            dto.setAddress(user.getUserInfo().getAddress());
            dto.setGender(user.getUserInfo().getGender());
            dto.setBirthDate(user.getUserInfo().getBirthDate());
        }

        if (user.getFamily() != null) {
            dto.setFamilyName(user.getFamily().getName());
        } else {
            dto.setFamilyName("Не состоит");
        }

        return dto;
    }
}

