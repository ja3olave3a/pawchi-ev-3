package com.pawchi.pawchi.repository;

import com.pawchi.pawchi.model.Detalle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DetalleRepository extends JpaRepository<Detalle, Long> {
    List<Detalle> findByVentaId(Long ventaId);
}