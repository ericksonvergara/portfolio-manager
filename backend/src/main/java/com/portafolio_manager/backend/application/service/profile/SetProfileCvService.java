package com.portafolio_manager.backend.application.service.profile;

import com.portafolio_manager.backend.application.port.in.profile.SetProfileCvUseCase;
import com.portafolio_manager.backend.application.port.out.document.DocumentStoragePort;
import com.portafolio_manager.backend.application.port.out.profile.ProfileRepositoryPort;
import com.portafolio_manager.backend.domain.document.PdfUpload;
import com.portafolio_manager.backend.domain.profile.Profile;
import com.portafolio_manager.backend.domain.profile.ProfileNotFoundException;

public class SetProfileCvService implements SetProfileCvUseCase {

    private final ProfileRepositoryPort profileRepository;
    private final DocumentStoragePort documentStorage;
    private final long maxBytes;

    public SetProfileCvService(ProfileRepositoryPort profileRepository, DocumentStoragePort documentStorage, long maxBytes) {
        this.profileRepository = profileRepository;
        this.documentStorage = documentStorage;
        this.maxBytes = maxBytes;
    }

    @Override
    public Profile execute(PdfUpload cv) {
        Profile current = profileRepository.find().orElseThrow(ProfileNotFoundException::new);
        cv.validate(maxBytes);
        String url = documentStorage.storePdf(cv.content());
        Profile updated;
        try {
            updated = profileRepository.setCv(url).orElseThrow(ProfileNotFoundException::new);
        } catch (RuntimeException exception) {
            // Not recorded: the new file would be an orphan.
            documentStorage.delete(url);
            throw exception;
        }
        if (current.cvUrl() != null) {
            documentStorage.delete(current.cvUrl());
        }
        return updated;
    }
}
