package com.pawchi.pawchi.controller;

import com.pawchi.pawchi.model.Rol;
import com.pawchi.pawchi.repository.RolRepository;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/roles")
@CrossOrigin(origins = "*")
public class RolController {

    private final RolRepository rolRepository;

    public RolController(RolRepository rolRepository) {
        this.rolRepository = rolRepository;
    }

    @GetMapping
    public List<Rol> listar() {
        Map<String, Rol> rolesUnicos = new LinkedHashMap<>();
        rolRepository.findAll(Sort.by(Sort.Direction.ASC, "id")).forEach(rol -> {
            if (rol.getNombre() != null && !rol.getNombre().isBlank()) {
                String clave = rol.getNombre().trim().toLowerCase(Locale.ROOT);
                rolesUnicos.putIfAbsent(clave, rol);
            }
        });
        return List.copyOf(rolesUnicos.values());
    }
}