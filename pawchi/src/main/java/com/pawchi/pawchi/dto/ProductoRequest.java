package com.pawchi.pawchi.dto;

public record ProductoRequest(
        String codigo,
        String nombre,
        String descripcion,
        Double precio,
        Integer stock,
        Integer stockCritico,
        String imagen,
        ColeccionRef coleccion
) {
    public record ColeccionRef(Long id) {
    }
}
