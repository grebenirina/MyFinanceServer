package org.bsuir.myfinanceserver.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoryReportDTO {
    private Integer categoryId;
    private String categoryName;
    private BigDecimal totalAmount;
    private Long transactionCount;
    private Double percentage; // Процент от общей суммы
}

