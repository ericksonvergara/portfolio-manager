package com.portafolio_manager.backend.infrastructure.web.admin.profile;

import com.portafolio_manager.backend.application.port.in.audit.RecordAuditEventUseCase;
import com.portafolio_manager.backend.application.port.in.profile.GetPublicProfileUseCase;
import com.portafolio_manager.backend.application.port.in.profile.RemoveProfileCvUseCase;
import com.portafolio_manager.backend.application.port.in.profile.RemoveProfilePhotoUseCase;
import com.portafolio_manager.backend.application.port.in.profile.SetProfileCvUseCase;
import com.portafolio_manager.backend.application.port.in.profile.SetProfilePhotoUseCase;
import com.portafolio_manager.backend.application.port.in.profile.UpdateProfileUseCase;
import com.portafolio_manager.backend.domain.audit.AuditAction;
import com.portafolio_manager.backend.domain.audit.AuditEvent;
import com.portafolio_manager.backend.domain.document.PdfUpload;
import com.portafolio_manager.backend.domain.image.ImageUpload;
import com.portafolio_manager.backend.domain.profile.Profile;
import com.portafolio_manager.backend.infrastructure.web.ClientIp;
import com.portafolio_manager.backend.infrastructure.web.profile.ProfileResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;

@RestController
@RequestMapping("/api/admin/profile")
class AdminProfileController implements AdminProfileApi {

    private final GetPublicProfileUseCase getProfileUseCase;
    private final UpdateProfileUseCase updateProfileUseCase;
    private final SetProfilePhotoUseCase setProfilePhotoUseCase;
    private final RemoveProfilePhotoUseCase removeProfilePhotoUseCase;
    private final SetProfileCvUseCase setProfileCvUseCase;
    private final RemoveProfileCvUseCase removeProfileCvUseCase;
    private final RecordAuditEventUseCase recordAuditEventUseCase;

    AdminProfileController(
            GetPublicProfileUseCase getProfileUseCase,
            UpdateProfileUseCase updateProfileUseCase,
            SetProfilePhotoUseCase setProfilePhotoUseCase,
            RemoveProfilePhotoUseCase removeProfilePhotoUseCase,
            SetProfileCvUseCase setProfileCvUseCase,
            RemoveProfileCvUseCase removeProfileCvUseCase,
            RecordAuditEventUseCase recordAuditEventUseCase
    ) {
        this.getProfileUseCase = getProfileUseCase;
        this.updateProfileUseCase = updateProfileUseCase;
        this.setProfilePhotoUseCase = setProfilePhotoUseCase;
        this.removeProfilePhotoUseCase = removeProfilePhotoUseCase;
        this.setProfileCvUseCase = setProfileCvUseCase;
        this.removeProfileCvUseCase = removeProfileCvUseCase;
        this.recordAuditEventUseCase = recordAuditEventUseCase;
    }

    @Override
    @GetMapping
    public ProfileResponse getProfile() {
        return ProfileResponse.from(getProfileUseCase.execute(null));
    }

    @Override
    @PutMapping
    public ProfileResponse updateProfile(@Valid @RequestBody ProfileRequest request) {
        return ProfileResponse.from(updateProfileUseCase.execute(request.toDraft()));
    }

    @Override
    @PutMapping(path = "/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProfileResponse setPhoto(@RequestPart("file") MultipartFile file) {
        return ProfileResponse.from(setProfilePhotoUseCase.execute(
                new ImageUpload(bytes(file), file.getOriginalFilename(), file.getContentType())));
    }

    @Override
    @DeleteMapping("/photo")
    public ProfileResponse removePhoto() {
        return ProfileResponse.from(removeProfilePhotoUseCase.execute(null));
    }

    @Override
    @PutMapping(path = "/cv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProfileResponse setCv(
            @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal Jwt jwt,
            HttpServletRequest http
    ) {
        PdfUpload cv = new PdfUpload(bytes(file), file.getOriginalFilename(), file.getContentType());
        Profile updated = setProfileCvUseCase.execute(cv);
        audit(AuditAction.CV_UPLOADED, cv.fileName(), jwt, http);
        return ProfileResponse.from(updated);
    }

    @Override
    @DeleteMapping("/cv")
    public ProfileResponse removeCv(@AuthenticationPrincipal Jwt jwt, HttpServletRequest http) {
        boolean hadCv = getProfileUseCase.execute(null).cvUrl() != null;
        Profile updated = removeProfileCvUseCase.execute(null);
        // Removing a CV that does not exist changes nothing, so there is nothing to audit.
        if (hadCv) {
            audit(AuditAction.CV_REMOVED, null, jwt, http);
        }
        return ProfileResponse.from(updated);
    }

    private void audit(AuditAction action, String fileName, Jwt jwt, HttpServletRequest http) {
        recordAuditEventUseCase.execute(AuditEvent.onCv(
                action, Long.valueOf(jwt.getSubject()), jwt.getClaimAsString("email"), fileName, ClientIp.of(http)));
    }

    private static byte[] bytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException exception) {
            throw new UncheckedIOException("Cannot read the uploaded file", exception);
        }
    }
}
