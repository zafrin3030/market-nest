package com.marketnest.marketnest_backend.mmmodule.dto;

import java.util.List;

public record CategoryTreeDto(
        Long id,
        String name,
        String slug,
        Long parentId,
        Integer sortOrder,
        Boolean active,
        List<CategoryTreeDto> children
) {
}
