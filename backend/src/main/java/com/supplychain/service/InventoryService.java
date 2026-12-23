package com.supplychain.service;

import com.supplychain.dto.PartRequest;
import com.supplychain.entity.Part;
import com.supplychain.entity.Part.StockStatus;
import com.supplychain.entity.Supplier;
import com.supplychain.exception.DuplicateResourceException;
import com.supplychain.exception.ResourceNotFoundException;
import com.supplychain.repository.PartRepository;
import com.supplychain.repository.PurchaseOrderRepository;
import com.supplychain.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final PartRepository partRepository;
    private final SupplierRepository supplierRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;

    public List<Part> getAllParts() {
        return partRepository.findAll();
    }

    public Part getPartById(Long id) {
        return partRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Part not found: " + id));
    }

    @Transactional
    public Part addPart(PartRequest request) {
        String partCode = request.getPartCode().trim();
        if (partRepository.existsByPartCodeIgnoreCase(partCode)) {
            throw new DuplicateResourceException("Part code already exists: " + partCode);
        }

        Part part = new Part();
        applyRequest(part, request, partCode);
        return partRepository.save(part);
    }

    @Transactional
    public Part updatePart(Long id, PartRequest request) {
        Part existing = getPartById(id);
        String partCode = request.getPartCode().trim();

        if (!existing.getPartCode().equalsIgnoreCase(partCode)
                && partRepository.existsByPartCodeIgnoreCase(partCode)) {
            throw new DuplicateResourceException("Part code already exists: " + partCode);
        }

        applyRequest(existing, request, partCode);
        return partRepository.save(existing);
    }

    @Transactional
    public void deletePart(Long id) {
        if (!partRepository.existsById(id)) {
            throw new ResourceNotFoundException("Part not found: " + id);
        }
        purchaseOrderRepository.deleteByPartId(id);
        partRepository.deleteById(id);
    }

    public List<Part> getLowStockParts() {
        return partRepository.findByStockStatusIn(List.of(StockStatus.LOW_STOCK, StockStatus.OUT_OF_STOCK));
    }

    public long getTotalParts() {
        return partRepository.count();
    }

    private void applyRequest(Part part, PartRequest request, String partCode) {
        Supplier supplier = supplierRepository.findById(request.getSupplier().getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Supplier not found: " + request.getSupplier().getId()));

        part.setName(request.getName().trim());
        part.setPartCode(partCode);
        part.setCategory(request.getCategory().trim());
        part.setQuantity(request.getQuantity());
        part.setUnitPrice(request.getUnitPrice());
        part.setSupplier(supplier);
        part.refreshStockStatus();
    }
}
