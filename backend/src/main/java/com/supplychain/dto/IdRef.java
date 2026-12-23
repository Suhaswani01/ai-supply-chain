package com.supplychain.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class IdRef {

    @NotNull(message = "Id is required")
    @Positive(message = "Id must be a positive number")
    private Long id;
}
