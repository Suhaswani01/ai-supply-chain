package com.supplychain.repository;

import com.supplychain.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {
    Optional<Supplier> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
}
