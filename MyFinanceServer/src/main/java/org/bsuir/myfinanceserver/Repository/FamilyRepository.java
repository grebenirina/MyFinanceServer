package org.bsuir.myfinanceserver.Repository;

import org.bsuir.myfinanceserver.Entities.Family;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FamilyRepository extends JpaRepository<Family, Integer> {
}


