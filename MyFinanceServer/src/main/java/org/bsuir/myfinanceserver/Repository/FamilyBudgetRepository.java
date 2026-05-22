package org.bsuir.myfinanceserver.Repository;

import org.bsuir.myfinanceserver.Entities.Family;
import org.bsuir.myfinanceserver.Entities.FamilyBudget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FamilyBudgetRepository extends JpaRepository<FamilyBudget, Integer> {
    Optional<FamilyBudget> findByFamily(Family family);
}


