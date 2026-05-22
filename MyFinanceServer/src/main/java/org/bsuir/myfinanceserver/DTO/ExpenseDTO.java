package org.bsuir.myfinanceserver.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseDTO {
    private Integer id;
    private String name;
    private BigDecimal amount;
    private LocalDate date;
    private Integer categoryId;
    private String categoryName;
    private String ownerLogin;
    private String ownerFirstName;
    private String ownerLastName;
}


