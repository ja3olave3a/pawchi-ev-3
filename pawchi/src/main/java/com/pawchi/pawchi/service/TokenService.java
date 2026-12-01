package com.pawchi.pawchi.service;

import com.pawchi.pawchi.model.Usuario;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Optional;

@Service
public class TokenService {
    private static final long DURACION_TOKEN_MILLIS = 15 * 60 * 1000;

    private final SecretKey signingKey;

    public TokenService(@Value("${pawchi.jwt.secret}") String secret) {
        byte[] secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (secretBytes.length < 32) {
            throw new IllegalArgumentException("PAWCHI_JWT_SECRET debe tener al menos 32 bytes");
        }
        this.signingKey = Keys.hmacShaKeyFor(secretBytes);
    }

    public String crearToken(Usuario usuario) {
        Date ahora = new Date();
        return Jwts.builder()
                .subject(usuario.getId().toString())
                .claim("rol", usuario.getRol().getNombre())
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + DURACION_TOKEN_MILLIS))
                .signWith(signingKey)
                .compact();
    }

    public Optional<Long> obtenerUsuarioId(String token) {
        try {
            String subject = Jwts.parser()
                    .verifyWith(signingKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
                    .getSubject();
            return Optional.of(Long.parseLong(subject));
        } catch (JwtException | IllegalArgumentException exception) {
            return Optional.empty();
        }
    }
}
