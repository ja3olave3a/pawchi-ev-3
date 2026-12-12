package com.pawchi.pawchi.dto;

public record ProductoResponse(
        Long id,
        String codigo,
        String nombre,
        String descripcion,
        Double precio,
        Integer stock,
        Integer stockCritico,
        String imagen,
        ColeccionResponse coleccion
) {
}
