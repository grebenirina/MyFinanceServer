package org.bsuir.myfinanceserver.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateBudgetRequest {
    private String name;
    private BigDecimal targetIncome;
    private BigDecimal targetExpense;
}

