package com.portafolio_manager.backend.application.port.in.profile;

import com.portafolio_manager.backend.application.port.in.UseCase;
import com.portafolio_manager.backend.domain.document.PdfUpload;
import com.portafolio_manager.backend.domain.profile.Profile;

/**
 * Uploads or replaces the downloadable CV (HU035); the replaced file is deleted. Throws
 * {@code ProfileNotFoundException} while the profile is not saved yet, or {@code InvalidDocumentException}.
 */
public interface SetProfileCvUseCase extends UseCase<PdfUpload, Profile> {
}
