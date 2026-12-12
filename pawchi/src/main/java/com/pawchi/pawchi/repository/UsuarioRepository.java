package com.pawchi.pawchi.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pawchi.pawchi.model.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByRun(String run);
}