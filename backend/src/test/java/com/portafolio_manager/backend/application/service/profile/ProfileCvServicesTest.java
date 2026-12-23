package com.portafolio_manager.backend.application.service.profile;

import com.portafolio_manager.backend.application.port.out.document.DocumentStoragePort;
import com.portafolio_manager.backend.application.port.out.profile.ProfileRepositoryPort;
import com.portafolio_manager.backend.domain.document.InvalidDocumentException;
import com.portafolio_manager.backend.domain.document.PdfUpload;
import com.portafolio_manager.backend.domain.profile.Profile;
import com.portafolio_manager.backend.domain.profile.ProfileNotFoundException;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/**
 * The downloadable CV (HU035): the services keep the stored files in step with the database.
 */
class ProfileCvServicesTest {

    private static final byte[] PDF = "%PDF-1.7 test".getBytes(StandardCharsets.US_ASCII);
    private static final PdfUpload VALID = new PdfUpload(PDF, "cv.pdf", "application/pdf");

    private final ProfileRepositoryPort profileRepository = mock(ProfileRepositoryPort.class);
    private final DocumentStoragePort storage = mock(DocumentStoragePort.class);
    private final SetProfileCvService set = new SetProfileCvService(profileRepository, storage, 1024);
    private final RemoveProfileCvService remove = new RemoveProfileCvService(profileRepository, storage);

    @Test
    void shouldReplaceTheCvAndDeleteThePreviousFile() {
        when(profileRepository.find()).thenReturn(Optional.of(profile("/uploads/old.pdf")));
        when(storage.storePdf(PDF)).thenReturn("/uploads/new.pdf");
        when(profileRepository.setCv("/uploads/new.pdf")).thenReturn(Optional.of(profile("/uploads/new.pdf")));

        assertThat(set.execute(VALID).cvUrl()).isEqualTo("/uploads/new.pdf");
        verify(storage).delete("/uploads/old.pdf");
    }

    @Test
    void shouldDeleteNothingWhenItIsTheFirstCv() {
        when(profileRepository.find()).thenReturn(Optional.of(profile(null)));
        when(storage.storePdf(PDF)).thenReturn("/uploads/new.pdf");
        when(profileRepository.setCv("/uploads/new.pdf")).thenReturn(Optional.of(profile("/uploads/new.pdf")));

        set.execute(VALID);

        verify(storage, never()).delete(any());
    }

    @Test
    void shouldStoreNothingWithoutAProfileOrWithAnInvalidFile() {
        when(profileRepository.find()).thenReturn(Optional.empty());
        assertThatThrownBy(() -> set.execute(VALID)).isInstanceOf(ProfileNotFoundException.class);

        when(profileRepository.find()).thenReturn(Optional.of(profile(null)));
        assertThatThrownBy(() -> set.execute(new PdfUpload(PDF, "cv.txt", "text/plain")))
                .isInstanceOf(InvalidDocumentException.class);
        verifyNoInteractions(storage);
    }

    @Test
    void shouldDeleteTheNewFileWhenItCannotBeRecorded() {
        when(profileRepository.find()).thenReturn(Optional.of(profile("/uploads/old.pdf")));
        when(storage.storePdf(PDF)).thenReturn("/uploads/new.pdf");
        when(profileRepository.setCv("/uploads/new.pdf")).thenThrow(new IllegalStateException("database down"));

        assertThatThrownBy(() -> set.execute(VALID)).isInstanceOf(IllegalStateException.class);
        verify(storage).delete("/uploads/new.pdf");
        verify(storage, never()).delete("/uploads/old.pdf");
    }

    @Test
    void shouldRemoveTheCvAndItsFile() {
        when(profileRepository.find()).thenReturn(Optional.of(profile("/uploads/cv.pdf")));
        when(profileRepository.setCv(null)).thenReturn(Optional.of(profile(null)));

        assertThat(remove.execute(null).cvUrl()).isNull();
        verify(storage).delete("/uploads/cv.pdf");
    }

    @Test
    void shouldChangeNothingWhenThereIsNoCvToRemove() {
        when(profileRepository.find()).thenReturn(Optional.of(profile(null)));

        assertThat(remove.execute(null).cvUrl()).isNull();
        verify(profileRepository, never()).setCv(any());
        verifyNoInteractions(storage);

        when(profileRepository.find()).thenReturn(Optional.empty());
        assertThatThrownBy(() -> remove.execute(null)).isInstanceOf(ProfileNotFoundException.class);
    }

    private static Profile profile(String cvUrl) {
        return new Profile("Erickson", "Titular", null, "Presentación", null, "contacto@example.com", null,
                List.of(), true, cvUrl, null);
    }
}
