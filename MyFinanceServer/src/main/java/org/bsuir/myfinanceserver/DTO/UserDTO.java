package org.bsuir.myfinanceserver.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private Integer id;
    private String login;
    private String firstName;
    private String lastName;
    private String familyName; // Название семьи или "Не состоит"
    private Integer roleId;
    private String roleName;
    private String phoneNumber;
    private String address;
    private String gender;
    private LocalDate birthDate;
}

