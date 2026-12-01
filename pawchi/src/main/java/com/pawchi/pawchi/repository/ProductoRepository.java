package com.pawchi.pawchi.repository;

import com.pawchi.pawchi.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
}