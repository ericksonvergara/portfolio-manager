package com.portafolio_manager.backend.application.service.profile;

import com.portafolio_manager.backend.application.port.in.profile.RemoveProfileCvUseCase;
import com.portafolio_manager.backend.application.port.out.document.DocumentStoragePort;
import com.portafolio_manager.backend.application.port.out.profile.ProfileRepositoryPort;
import com.portafolio_manager.backend.domain.profile.Profile;
import com.portafolio_manager.backend.domain.profile.ProfileNotFoundException;

public class RemoveProfileCvService implements RemoveProfileCvUseCase {

    private final ProfileRepositoryPort profileRepository;
    private final DocumentStoragePort documentStorage;

    public RemoveProfileCvService(ProfileRepositoryPort profileRepository, DocumentStoragePort documentStorage) {
        this.profileRepository = profileRepository;
        this.documentStorage = documentStorage;
    }

    @Override
    public Profile execute(Void input) {
        Profile profile = profileRepository.find().orElseThrow(ProfileNotFoundException::new);
        if (profile.cvUrl() == null) {
            return profile;
        }
        Profile updated = profileRepository.setCv(null).orElseThrow(ProfileNotFoundException::new);
        documentStorage.delete(profile.cvUrl());
        return updated;
    }
}
