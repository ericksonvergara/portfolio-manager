package com.portafolio_manager.backend.infrastructure.web.admin.account;

import com.portafolio_manager.backend.application.port.in.audit.RecordAuditEventUseCase;
import com.portafolio_manager.backend.application.port.in.auth.ChangePasswordCommand;
import com.portafolio_manager.backend.application.port.in.auth.ChangePasswordUseCase;
import com.portafolio_manager.backend.domain.audit.AuditAction;
import com.portafolio_manager.backend.domain.audit.AuditEvent;
import com.portafolio_manager.backend.infrastructure.web.ClientIp;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/account")
class AdminAccountController implements AdminAccountApi {

    private final ChangePasswordUseCase changePasswordUseCase;
    private final RecordAuditEventUseCase recordAuditEventUseCase;

    AdminAccountController(
            ChangePasswordUseCase changePasswordUseCase,
            RecordAuditEventUseCase recordAuditEventUseCase
    ) {
        this.changePasswordUseCase = changePasswordUseCase;
        this.recordAuditEventUseCase = recordAuditEventUseCase;
    }

    @Override
    @PutMapping("/password")
    public ResponseEntity<Void> changePassword(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ChangePasswordRequest request,
            HttpServletRequest http
    ) {
        changePasswordUseCase.execute(new ChangePasswordCommand(
                Long.valueOf(jwt.getSubject()),
                request.currentPassword(),
                request.newPassword(),
                jwt.getId(),
                jwt.getExpiresAt()
        ));
        recordAuditEventUseCase.execute(AuditEvent.of(
                AuditAction.PASSWORD_CHANGED, Long.valueOf(jwt.getSubject()), jwt.getClaimAsString("email"),
                ClientIp.of(http)));
        return ResponseEntity.noContent().build();
    }
}
