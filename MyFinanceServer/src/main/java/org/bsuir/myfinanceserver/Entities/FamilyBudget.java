package org.bsuir.myfinanceserver.Entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "familybudget")
public class FamilyBudget {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "family_budget_id")
    private int id;

    @Column(name = "budget_name")
    private String name;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "target_income")
    private BigDecimal targetIncome;

    @Column(name = "target_expense")
    private BigDecimal targetExpense;

    @Column(name = "current_income")
    private BigDecimal currentIncome;

    @Column(name = "current_expense")
    private BigDecimal currentExpense;

    @ManyToOne
    @JoinColumn(name = "family_id")
    private Family family;
}
