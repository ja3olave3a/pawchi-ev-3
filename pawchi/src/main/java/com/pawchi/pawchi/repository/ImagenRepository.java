package com.pawchi.pawchi.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pawchi.pawchi.model.Imagen;

public interface ImagenRepository extends JpaRepository<Imagen, Long> {
    List<Imagen> findByProducto_IdInOrderByIdAsc(Collection<Long> productoIds);
    List<Imagen> findByProducto_IdOrderByIdAsc(Long productoId);
}
