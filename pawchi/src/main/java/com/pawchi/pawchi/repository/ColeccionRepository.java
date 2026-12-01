package com.pawchi.pawchi.repository;

import com.pawchi.pawchi.model.Coleccion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ColeccionRepository extends JpaRepository<Coleccion, Long> {
}