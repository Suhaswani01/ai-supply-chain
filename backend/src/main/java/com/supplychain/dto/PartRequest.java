package com.supplychain.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PartRequest {

    @NotBlank(message = "Part name is required")
    @Size(max = 255, message = "Part name must be at most 255 characters")
    private String name;

    @NotBlank(message = "Part code is required")
    @Size(max = 100, message = "Part code must be at most 100 characters")
    private String partCode;

    @NotBlank(message = "Category is required")
    @Size(max = 100, message = "Category must be at most 100 characters")
    private String category;

    @NotNull(message = "Quantity is required")
    @Min(value = 0, message = "Quantity cannot be negative")
    @Max(value = 1000000, message = "Quantity cannot exceed 1,000,000")
    private Integer quantity;

    @NotNull(message = "Unit price is required")
    @DecimalMin(value = "0.00", message = "Unit price cannot be negative")
    @DecimalMax(value = "9999999999.99", message = "Unit price exceeds allowed limit")
    @Digits(integer = 10, fraction = 2, message = "Unit price can have at most 2 decimal places")
    private BigDecimal unitPrice;

    @NotNull(message = "Supplier is required")
    @Valid
    private IdRef supplier;
}
