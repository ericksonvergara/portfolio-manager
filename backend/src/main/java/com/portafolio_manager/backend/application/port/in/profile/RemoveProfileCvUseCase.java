package com.portafolio_manager.backend.application.port.in.profile;

import com.portafolio_manager.backend.application.port.in.UseCase;
import com.portafolio_manager.backend.domain.profile.Profile;

/**
 * Removes the downloadable CV (HU035) and deletes its file. Without a CV it changes nothing.
 */
public interface RemoveProfileCvUseCase extends UseCase<Void, Profile> {
}
