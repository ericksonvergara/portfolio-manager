package com.portafolio_manager.backend.infrastructure.web.admin.audit;

import com.portafolio_manager.backend.application.port.in.audit.ListAuditEntriesUseCase;
import com.portafolio_manager.backend.domain.audit.AuditAction;
import com.portafolio_manager.backend.domain.audit.AuditQuery;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/audit")
class AdminAuditController implements AdminAuditApi {

    private final ListAuditEntriesUseCase listAuditEntriesUseCase;

    AdminAuditController(ListAuditEntriesUseCase listAuditEntriesUseCase) {
        this.listAuditEntriesUseCase = listAuditEntriesUseCase;
    }

    @Override
    @GetMapping
    public AuditPageResponse listEntries(
            @RequestParam(name = "action", required = false) AuditAction action,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size
    ) {
        return AuditPageResponse.from(listAuditEntriesUseCase.execute(new AuditQuery(action, page, size)));
    }
}
