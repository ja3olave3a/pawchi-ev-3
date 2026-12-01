package com.pawchi.pawchi.repository;

import com.pawchi.pawchi.model.Imagen;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ImagenRepository extends JpaRepository<Imagen, Long> {
    List<Imagen> findByProducto_IdInOrderByIdAsc(Collection<Long> productoIds);
}
