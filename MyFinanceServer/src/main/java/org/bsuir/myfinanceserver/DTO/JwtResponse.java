package org.bsuir.myfinanceserver.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Integer roleId; // ID роли пользователя
    
    public JwtResponse(String token) {
        this.token = token;
        this.type = "Bearer";
    }
    
    public JwtResponse(String token, Integer roleId) {
        this.token = token;
        this.type = "Bearer";
        this.roleId = roleId;
    }
}

