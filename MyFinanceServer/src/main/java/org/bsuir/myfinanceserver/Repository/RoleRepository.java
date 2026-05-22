package org.bsuir.myfinanceserver.Repository;

import org.bsuir.myfinanceserver.Entities.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RoleRepository extends JpaRepository<Role, Integer> {
}

