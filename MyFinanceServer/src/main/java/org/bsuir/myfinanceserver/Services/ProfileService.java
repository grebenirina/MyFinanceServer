package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.ChangePasswordRequest;
import org.bsuir.myfinanceserver.DTO.ProfileDTO;
import org.bsuir.myfinanceserver.DTO.UpdateProfileRequest;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Entities.UserInfo;
import org.bsuir.myfinanceserver.Repository.UserRepository;
import org.bsuir.myfinanceserver.Utils.SecurityUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SecurityUtil securityUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public ProfileDTO getProfile() {
        User currentUser = securityUtil.getCurrentUser();
        return convertToDTO(currentUser);
    }

    @Transactional
    public ProfileDTO updateProfile(UpdateProfileRequest request) {
        User currentUser = securityUtil.getCurrentUser();
        
        // Валидация длины полей
        if (request.getFirstName() != null && request.getFirstName().length() > 50) {
            throw new RuntimeException("Имя не должно превышать 50 символов");
        }
        if (request.getLastName() != null && request.getLastName().length() > 50) {
            throw new RuntimeException("Фамилия не должна превышать 50 символов");
        }
        if (request.getPhoneNumber() != null && request.getPhoneNumber().length() > 20) {
            throw new RuntimeException("Номер телефона не должен превышать 20 символов");
        }
        if (request.getAddress() != null && request.getAddress().length() > 255) {
            throw new RuntimeException("Адрес не должен превышать 255 символов");
        }
        if (request.getGender() != null && request.getGender().length() > 20) {
            throw new RuntimeException("Пол не должен превышать 20 символов");
        }
        
        // Получаем или создаем UserInfo
        UserInfo userInfo = currentUser.getUserInfo();
        if (userInfo == null) {
            userInfo = UserInfo.builder().build();
            currentUser.setUserInfo(userInfo);
        }

        // Обновляем данные
        userInfo.setFirstName(request.getFirstName());
        userInfo.setLastName(request.getLastName());
        userInfo.setBirthDate(request.getBirthDate());
        userInfo.setPhoneNumber(request.getPhoneNumber());
        userInfo.setAddress(request.getAddress());
        userInfo.setGender(request.getGender());

        currentUser.setUserInfo(userInfo);
        userRepository.save(currentUser);

        return convertToDTO(currentUser);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        User currentUser = securityUtil.getCurrentUser();

        // Проверяем старый пароль
        if (!passwordEncoder.matches(request.getOldPassword(), currentUser.getPassword())) {
            throw new RuntimeException("Старый пароль неверен");
        }

        // Проверяем, что новый пароль и подтверждение совпадают
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Новый пароль и подтверждение не совпадают");
        }

        // Проверяем, что новый пароль отличается от старого
        if (passwordEncoder.matches(request.getNewPassword(), currentUser.getPassword())) {
            throw new RuntimeException("Новый пароль должен отличаться от старого");
        }

        // Обновляем пароль
        currentUser.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(currentUser);
    }

    private ProfileDTO convertToDTO(User user) {
        ProfileDTO dto = new ProfileDTO();
        dto.setId(user.getId());
        dto.setLogin(user.getLogin());
        
        if (user.getUserInfo() != null) {
            UserInfo userInfo = user.getUserInfo();
            dto.setFirstName(userInfo.getFirstName());
            dto.setLastName(userInfo.getLastName());
            dto.setBirthDate(userInfo.getBirthDate());
            dto.setPhoneNumber(userInfo.getPhoneNumber());
            dto.setAddress(userInfo.getAddress());
            dto.setGender(userInfo.getGender());
        }
        
        return dto;
    }
}

