package com.supplychain.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PurchaseOrderRequest {

    @NotBlank(message = "PO number is required")
    @Size(max = 100, message = "PO number must be at most 100 characters")
    private String poNumber;

    @NotNull(message = "Part is required")
    @Valid
    private IdRef part;

    @NotNull(message = "Supplier is required")
    @Valid
    private IdRef supplier;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 1000000, message = "Quantity cannot exceed 1,000,000")
    private Integer quantity;
}
