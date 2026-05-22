package org.bsuir.myfinanceserver.Services;

import org.bsuir.myfinanceserver.DTO.CreateFamilyRequest;
import org.bsuir.myfinanceserver.DTO.FamilyDTO;
import org.bsuir.myfinanceserver.DTO.FamilyInfoDTO;
import org.bsuir.myfinanceserver.DTO.FamilyMemberDTO;
import org.bsuir.myfinanceserver.Entities.Family;
import org.bsuir.myfinanceserver.Entities.User;
import org.bsuir.myfinanceserver.Repository.FamilyRepository;
import org.bsuir.myfinanceserver.Repository.UserRepository;
import org.bsuir.myfinanceserver.Utils.SecurityUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FamilyService {

    @Autowired
    private FamilyRepository familyRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SecurityUtil securityUtil;

    @Autowired(required = false)
    private BudgetService budgetService;

    @Transactional
    public FamilyDTO createFamily(CreateFamilyRequest request) {
        User currentUser = securityUtil.getCurrentUser();

        if (currentUser.getFamily() != null) {
            throw new RuntimeException("User already belongs to a family");
        }

        Family family = Family.builder()
                .name(request.getName())
                .build();
        family = familyRepository.save(family);

        currentUser.setFamily(family);
        currentUser.setHead(true);
        userRepository.save(currentUser);

        // Создаем начальный бюджет для семьи (если BudgetService доступен)
        if (budgetService != null) {
            budgetService.createInitialBudget(family);
        }

        return new FamilyDTO(family.getId(), family.getName());
    }

    @Transactional
    public void inviteUser(String login) {
        User currentUser = securityUtil.getCurrentUser();

        if (!currentUser.isHead()) {
            throw new RuntimeException("Only family head can invite users");
        }

        if (currentUser.getFamily() == null) {
            throw new RuntimeException("User is not a member of any family");
        }

        User invitedUser = userRepository.findByLogin(login)
                .orElseThrow(() -> new RuntimeException("User with login " + login + " not found"));

        if (invitedUser.getFamily() != null) {
            throw new RuntimeException("User already belongs to a family");
        }

        invitedUser.setFamily(currentUser.getFamily());
        userRepository.save(invitedUser);
    }

    public FamilyDTO getCurrentUserFamily() {
        User currentUser = securityUtil.getCurrentUser();
        if (currentUser.getFamily() == null) {
            return null;
        }
        Family family = currentUser.getFamily();
        return new FamilyDTO(family.getId(), family.getName());
    }

    public FamilyInfoDTO getFamilyInfo() {
        User currentUser = securityUtil.getCurrentUser();
        if (currentUser.getFamily() == null) {
            return null;
        }
        Family family = currentUser.getFamily();
        List<User> familyMembers = userRepository.findAll().stream()
                .filter(u -> u.getFamily() != null && u.getFamily().getId() == family.getId())
                .collect(Collectors.toList());

        List<FamilyMemberDTO> members = familyMembers.stream()
                .map(this::convertToMemberDTO)
                .collect(Collectors.toList());

        FamilyDTO familyDTO = new FamilyDTO(family.getId(), family.getName());
        FamilyInfoDTO familyInfoDTO = new FamilyInfoDTO();
        familyInfoDTO.setFamily(familyDTO);
        familyInfoDTO.setMembers(members);
        familyInfoDTO.setHead(currentUser.isHead());
        return familyInfoDTO;
    }

    @Transactional
    public void removeUserFromFamily(Integer userId) {
        User currentUser = securityUtil.getCurrentUser();

        if (!currentUser.isHead()) {
            throw new RuntimeException("Only family head can remove users from family");
        }

        if (currentUser.getFamily() == null) {
            throw new RuntimeException("User is not a member of any family");
        }

        User userToRemove = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (userToRemove.getFamily() == null || 
            userToRemove.getFamily().getId() != currentUser.getFamily().getId()) {
            throw new RuntimeException("User is not a member of your family");
        }

        if (userToRemove.isHead()) {
            throw new RuntimeException("Cannot remove family head");
        }

        userToRemove.setFamily(null);
        userRepository.save(userToRemove);
    }

    @Transactional
    public void deleteFamily() {
        User currentUser = securityUtil.getCurrentUser();

        if (!currentUser.isHead()) {
            throw new RuntimeException("Only family head can delete family");
        }

        if (currentUser.getFamily() == null) {
            throw new RuntimeException("User is not a member of any family");
        }

        Family family = currentUser.getFamily();
        List<User> familyMembers = userRepository.findAll().stream()
                .filter(u -> u.getFamily() != null && u.getFamily().getId() == family.getId())
                .collect(Collectors.toList());

        // Удаляем всех пользователей из семьи
        for (User member : familyMembers) {
            member.setFamily(null);
            member.setHead(false);
            userRepository.save(member);
        }

        // Удаляем саму семью
        familyRepository.delete(family);
    }

    @Transactional
    public void leaveFamily() {
        User currentUser = securityUtil.getCurrentUser();

        if (currentUser.getFamily() == null) {
            throw new RuntimeException("User is not a member of any family");
        }

        if (currentUser.isHead()) {
            throw new RuntimeException("Family head cannot leave family. Delete family instead.");
        }

        currentUser.setFamily(null);
        userRepository.save(currentUser);
    }

    private FamilyMemberDTO convertToMemberDTO(User user) {
        FamilyMemberDTO dto = new FamilyMemberDTO();
        dto.setId(user.getId());
        dto.setLogin(user.getLogin());
        dto.setHead(user.isHead());
        if (user.getUserInfo() != null) {
            dto.setFirstName(user.getUserInfo().getFirstName());
            dto.setLastName(user.getUserInfo().getLastName());
        }
        if (user.getRole() != null) {
            dto.setRole(user.getRole().getName());
        }
        return dto;
    }
}


