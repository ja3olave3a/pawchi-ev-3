package com.pawchi.pawchi.service;

import com.pawchi.pawchi.model.Rol;
import com.pawchi.pawchi.model.Usuario;
import com.pawchi.pawchi.repository.RolRepository;
import com.pawchi.pawchi.repository.UsuarioRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "pawchi.demo-accounts", name = "enabled", havingValue = "true", matchIfMissing = true)
public class DemoAccountSeeder implements ApplicationRunner {
    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoAccountSeeder(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        crearCuentaSiNoExiste("Administración demo", "admin@pawchi.cl", "Admin123!", "ADMIN");
        crearCuentaSiNoExiste("Vendedor demo", "vendedor@pawchi.cl", "Vendedor123!", "VENDEDOR");
    }

    private void crearCuentaSiNoExiste(String nombre, String email, String password, String nombreRol) {
        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            return;
        }

        Rol rol = rolRepository.findFirstByNombreIgnoreCaseOrderByIdAsc(nombreRol)
                .orElseThrow(() -> new IllegalStateException("No existe el rol requerido para la cuenta demo: " + nombreRol));

        Usuario usuario = new Usuario();
        usuario.setNombre(nombre);
        usuario.setEmail(email);
        usuario.setPassword(passwordEncoder.encode(password));
        usuario.setRol(rol);
        usuarioRepository.save(usuario);
    }
}
