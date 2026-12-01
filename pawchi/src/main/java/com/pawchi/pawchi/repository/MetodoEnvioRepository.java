package com.pawchi.pawchi.repository;

import com.pawchi.pawchi.model.MetodoEnvio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MetodoEnvioRepository extends JpaRepository<MetodoEnvio, Long> {
    List<MetodoEnvio> findAllByOrderByIdAsc();
}