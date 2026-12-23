package com.supplychain.service;

import com.supplychain.dto.SupplierRequest;
import com.supplychain.entity.Part;
import com.supplychain.entity.Supplier;
import com.supplychain.exception.DuplicateResourceException;
import com.supplychain.exception.ResourceNotFoundException;
import com.supplychain.repository.PurchaseOrderRepository;
import com.supplychain.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SupplierService {

    private final SupplierRepository supplierRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;

    public List<Supplier> getAllSuppliers() {
        return supplierRepository.findAll();
    }

    public Supplier getSupplierById(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found: " + id));
    }

    @Transactional
    public Supplier addSupplier(SupplierRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (supplierRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email already exists: " + email);
        }
        return supplierRepository.save(toEntity(new Supplier(), request, email));
    }

    @Transactional
    public Supplier updateSupplier(Long id, SupplierRequest request) {
        Supplier existing = getSupplierById(id);
        String email = request.getEmail().trim().toLowerCase();

        if (!existing.getEmail().equalsIgnoreCase(email)
                && supplierRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email already exists: " + email);
        }

        return supplierRepository.save(toEntity(existing, request, email));
    }

    @Transactional
    public void deleteSupplier(Long id) {
        Supplier supplier = getSupplierById(id);

        purchaseOrderRepository.deleteBySupplierId(id);
        if (supplier.getParts() != null) {
            for (Part part : supplier.getParts()) {
                purchaseOrderRepository.deleteByPartId(part.getId());
            }
        }
        supplierRepository.delete(supplier);
    }

    public long getTotalSuppliers() {
        return supplierRepository.count();
    }

    private Supplier toEntity(Supplier supplier, SupplierRequest request, String email) {
        supplier.setName(request.getName().trim());
        supplier.setEmail(email);
        supplier.setPhone(request.getPhone().trim());
        supplier.setAddress(request.getAddress().trim());
        supplier.setRating(request.getRating());
        supplier.setStatus(request.getStatus());
        return supplier;
    }
}
