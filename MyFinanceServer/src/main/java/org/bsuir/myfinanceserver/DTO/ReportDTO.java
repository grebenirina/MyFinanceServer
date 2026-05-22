package org.bsuir.myfinanceserver.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReportDTO {
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal totalIncome;
    private BigDecimal totalExpense;
    private BigDecimal balance;
    private BigDecimal previousPeriodIncome;
    private BigDecimal previousPeriodExpense;
    private BigDecimal previousPeriodBalance;
    private List<CategoryReportDTO> incomeByCategory;
    private List<CategoryReportDTO> expenseByCategory;
}

