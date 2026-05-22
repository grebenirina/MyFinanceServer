package org.bsuir.myfinanceserver.Repository;

import org.bsuir.myfinanceserver.Entities.Income;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IncomeRepository extends JpaRepository<Income, Integer> {
}

