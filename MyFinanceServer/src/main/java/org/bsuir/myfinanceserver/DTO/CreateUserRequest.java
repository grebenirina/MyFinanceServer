package org.bsuir.myfinanceserver.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateUserRequest {
    private String login;
    private String password;
    private String firstName;
    private String lastName;
    private Integer roleId; // По умолчанию 2 (USER), но админ может задать
}

