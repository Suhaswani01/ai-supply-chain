package com.supplychain.repository;

import com.supplychain.entity.PurchaseOrder;
import com.supplychain.entity.PurchaseOrder.POStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {
    List<PurchaseOrder> findByStatus(POStatus status);
    List<PurchaseOrder> findBySupplierId(Long supplierId);
    List<PurchaseOrder> findByPartId(Long partId);
    List<PurchaseOrder> findAllByOrderByCreatedAtDesc();
    long countByStatus(POStatus status);
    boolean existsByPoNumberIgnoreCase(String poNumber);

    @Transactional
    void deleteByPartId(Long partId);

    @Transactional
    void deleteBySupplierId(Long supplierId);
}
