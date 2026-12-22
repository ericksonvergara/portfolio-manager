package com.portafolio_manager.backend.application.service.auth;

import com.portafolio_manager.backend.application.port.in.auth.AuthenticationResult;
import com.portafolio_manager.backend.application.port.out.auth.AccessToken;
import com.portafolio_manager.backend.application.port.out.auth.AccessTokenProviderPort;
import com.portafolio_manager.backend.application.port.out.auth.RefreshTokenGeneratorPort;
import com.portafolio_manager.backend.application.port.out.auth.RefreshTokenRepositoryPort;
import com.portafolio_manager.backend.domain.auth.RefreshToken;
import com.portafolio_manager.backend.domain.user.Role;
import com.portafolio_manager.backend.domain.user.User;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Duration;
import java.time.Instant;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * The pair of tokens every login and renewal hands out (HU007, HU008).
 */
class SessionIssuerTest {

    private static final Instant NOW = Instant.parse("2026-12-02T15:00:00Z");
    private static final Duration REFRESH_TTL = Duration.ofDays(7);
    private static final User ADMIN = new User(
            1L, "Admin", "admin@example.com", "hash", Set.of(Role.ADMIN), true, null
    );

    private final AccessTokenProviderPort accessTokenProvider = mock(AccessTokenProviderPort.class);
    private final RefreshTokenGeneratorPort refreshTokenGenerator = mock(RefreshTokenGeneratorPort.class);
    private final RefreshTokenRepositoryPort refreshTokenRepository = mock(RefreshTokenRepositoryPort.class);
    private final SessionIssuer issuer =
            new SessionIssuer(accessTokenProvider, refreshTokenGenerator, refreshTokenRepository, REFRESH_TTL);

    @Test
    void shouldHandOutTheAccessTokenAndTheRawRefreshToken() {
        Instant accessExpiry = NOW.plus(Duration.ofMinutes(15));
        when(accessTokenProvider.generate(ADMIN)).thenReturn(new AccessToken("jwt", "jti-1", accessExpiry));
        when(refreshTokenGenerator.generate()).thenReturn("raw-refresh");
        when(refreshTokenGenerator.hash("raw-refresh")).thenReturn("hashed-refresh");
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(call -> call.getArgument(0));

        AuthenticationResult result = issuer.issue(ADMIN, NOW);

        assertThat(result.accessToken()).isEqualTo("jwt");
        assertThat(result.accessTokenExpiresAt()).isEqualTo(accessExpiry);
        assertThat(result.refreshToken()).isEqualTo("raw-refresh");
        assertThat(result.refreshTokenExpiresAt()).isEqualTo(NOW.plus(REFRESH_TTL));
    }

    @Test
    void shouldStoreOnlyTheHashOfTheRefreshToken() {
        when(accessTokenProvider.generate(ADMIN)).thenReturn(new AccessToken("jwt", "jti-1", NOW));
        when(refreshTokenGenerator.generate()).thenReturn("raw-refresh");
        when(refreshTokenGenerator.hash("raw-refresh")).thenReturn("hashed-refresh");
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(call -> call.getArgument(0));

        issuer.issue(ADMIN, NOW);

        // A leaked table must not give working sessions: the raw token only travels to the client.
        ArgumentCaptor<RefreshToken> stored = ArgumentCaptor.forClass(RefreshToken.class);
        verify(refreshTokenRepository).save(stored.capture());
        assertThat(stored.getValue().userId()).isEqualTo(1L);
        assertThat(stored.getValue().tokenHash()).isEqualTo("hashed-refresh").isNotEqualTo("raw-refresh");
        assertThat(stored.getValue().expiresAt()).isEqualTo(NOW.plus(REFRESH_TTL));
        assertThat(stored.getValue().isRevoked()).isFalse();
    }
}
