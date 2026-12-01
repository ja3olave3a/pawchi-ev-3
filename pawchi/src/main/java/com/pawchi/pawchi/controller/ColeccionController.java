package com.pawchi.pawchi.controller;

import com.pawchi.pawchi.model.Coleccion;
import com.pawchi.pawchi.repository.ColeccionRepository;
import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/colecciones")
@CrossOrigin(origins = "*")
public class ColeccionController {

    private final ColeccionRepository coleccionRepository;

    public ColeccionController(ColeccionRepository coleccionRepository) {
        this.coleccionRepository = coleccionRepository;
    }

    @GetMapping
    public List<Coleccion> listar() {
        return coleccionRepository.findAll();
    }
}