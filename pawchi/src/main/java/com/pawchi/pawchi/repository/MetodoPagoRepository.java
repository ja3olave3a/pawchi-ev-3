package com.pawchi.pawchi.repository;

import com.pawchi.pawchi.model.MetodoPago;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MetodoPagoRepository extends JpaRepository<MetodoPago, Long> {
    List<MetodoPago> findAllByOrderByIdAsc();
}