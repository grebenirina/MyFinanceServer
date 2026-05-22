package org.bsuir.myfinanceserver.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserRequest {
    private String login;
    private String firstName;
    private String lastName;
    private String password; // Опционально, если null - не меняем
    private Integer roleId; // Опционально
    private String phoneNumber;
    private String address;
    private String gender;
    private LocalDate birthDate;
}

