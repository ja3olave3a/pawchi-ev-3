package com.pawchi.pawchi.dto;

public record ProductoResponse(
        Long id,
        String nombre,
        String descripcion,
        Double precio,
        Integer stock,
        String imagen,
        ColeccionResponse coleccion
) {
}
