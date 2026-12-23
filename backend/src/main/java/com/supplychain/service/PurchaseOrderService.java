package com.supplychain.service;

import com.supplychain.dto.PurchaseOrderRequest;
import com.supplychain.entity.Part;
import com.supplychain.entity.PurchaseOrder;
import com.supplychain.entity.PurchaseOrder.POStatus;
import com.supplychain.entity.Supplier;
import com.supplychain.entity.Supplier.SupplierStatus;
import com.supplychain.exception.DuplicateResourceException;
import com.supplychain.exception.InvalidOperationException;
import com.supplychain.exception.ResourceNotFoundException;
import com.supplychain.repository.PartRepository;
import com.supplychain.repository.PurchaseOrderRepository;
import com.supplychain.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PartRepository partRepository;
    private final SupplierRepository supplierRepository;

    public List<PurchaseOrder> getAllPOs() {
        return purchaseOrderRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<PurchaseOrder> getPendingPOs() {
        return purchaseOrderRepository.findByStatus(POStatus.PENDING);
    }

    public PurchaseOrder getPOById(Long id) {
        return purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found: " + id));
    }

    @Transactional
    public PurchaseOrder createPO(PurchaseOrderRequest request) {
        String poNumber = request.getPoNumber().trim();
        if (purchaseOrderRepository.existsByPoNumberIgnoreCase(poNumber)) {
            throw new DuplicateResourceException("PO number already exists: " + poNumber);
        }

        Part part = partRepository.findById(request.getPart().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Part not found: " + request.getPart().getId()));
        Supplier supplier = supplierRepository.findById(request.getSupplier().getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Supplier not found: " + request.getSupplier().getId()));

        if (supplier.getStatus() == SupplierStatus.INACTIVE) {
            throw new InvalidOperationException("Cannot create a purchase order for an inactive supplier");
        }

        BigDecimal totalAmount = part.getUnitPrice()
                .multiply(BigDecimal.valueOf(request.getQuantity()))
                .setScale(2, RoundingMode.HALF_UP);

        PurchaseOrder po = new PurchaseOrder();
        po.setPoNumber(poNumber);
        po.setPart(part);
        po.setSupplier(supplier);
        po.setQuantity(request.getQuantity());
        po.setTotalAmount(totalAmount);
        po.setStatus(POStatus.PENDING);
        return purchaseOrderRepository.save(po);
    }

    @Transactional
    public PurchaseOrder approvePO(Long id) {
        PurchaseOrder po = getPOById(id);
        requirePending(po, "approved");

        Part part = po.getPart();
        int updatedQty = Math.addExact(part.getQuantity(), po.getQuantity());
        part.setQuantity(updatedQty);
        part.refreshStockStatus();
        partRepository.save(part);

        po.setStatus(POStatus.APPROVED);
        return purchaseOrderRepository.save(po);
    }

    @Transactional
    public PurchaseOrder rejectPO(Long id) {
        PurchaseOrder po = getPOById(id);
        requirePending(po, "rejected");
        po.setStatus(POStatus.REJECTED);
        return purchaseOrderRepository.save(po);
    }

    public long getPendingCount() {
        return purchaseOrderRepository.countByStatus(POStatus.PENDING);
    }

    @Transactional
    public void deletePO(Long id) {
        if (!purchaseOrderRepository.existsById(id)) {
            throw new ResourceNotFoundException("Purchase order not found: " + id);
        }
        purchaseOrderRepository.deleteById(id);
    }

    private void requirePending(PurchaseOrder po, String action) {
        if (po.getStatus() != POStatus.PENDING) {
            throw new InvalidOperationException(
                    "Only a pending purchase order can be " + action + ". Current status: " + po.getStatus());
        }
    }
}
