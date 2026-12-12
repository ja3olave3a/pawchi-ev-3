package com.pawchi.pawchi.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pawchi.pawchi.model.Producto;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    boolean existsByCodigoIgnoreCase(String codigo);
    boolean existsByCodigoIgnoreCaseAndIdNot(String codigo, Long id);
}