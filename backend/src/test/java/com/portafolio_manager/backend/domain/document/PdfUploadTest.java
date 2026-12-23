package com.portafolio_manager.backend.domain.document;

import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PdfUploadTest {

    private static final byte[] PDF = "%PDF-1.7\n%âãÏÓ\n".getBytes(StandardCharsets.ISO_8859_1);

    @Test
    void shouldAcceptARealPdf() {
        assertThatCode(() -> new PdfUpload(PDF, "CV Erickson.PDF", "application/pdf").validate(1024))
                .doesNotThrowAnyException();
    }

    @Test
    void shouldRejectAnEmptyOrTooLargeFile() {
        assertThatThrownBy(() -> new PdfUpload(new byte[0], "cv.pdf", "application/pdf").validate(1024))
                .isInstanceOf(InvalidDocumentException.class)
                .hasMessage("The file is empty");
        assertThatThrownBy(() -> new PdfUpload(PDF, "cv.pdf", "application/pdf").validate(4))
                .isInstanceOf(DocumentTooLargeException.class);
    }

    @Test
    void shouldCheckTheExtensionTheRealContentAndTheDeclaredType() {
        assertThatThrownBy(() -> new PdfUpload(PDF, "cv.docx", "application/pdf").validate(1024))
                .hasMessage("Only PDF files are allowed");
        assertThatThrownBy(() -> new PdfUpload(PDF, null, "application/pdf").validate(1024))
                .hasMessage("Only PDF files are allowed");
        // A PNG renamed to .pdf
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n'};
        assertThatThrownBy(() -> new PdfUpload(png, "cv.pdf", "application/pdf").validate(1024))
                .hasMessage("The file content is not a PDF document");
        assertThatThrownBy(() -> new PdfUpload(new byte[]{'%', 'P'}, "cv.pdf", "application/pdf").validate(1024))
                .hasMessage("The file content is not a PDF document");
        assertThatThrownBy(() -> new PdfUpload(PDF, "cv.pdf", "text/plain").validate(1024))
                .hasMessage("The file type does not match its content");
        assertThatThrownBy(() -> new PdfUpload(PDF, "cv.pdf", null).validate(1024))
                .hasMessage("The file type does not match its content");
    }

    @Test
    void shouldKeepOnlyTheNameOfTheFileForTheAuditTrail() {
        assertThat(new PdfUpload(PDF, "C:\\Users\\yo\\CV 2026.pdf", null).fileName()).isEqualTo("CV 2026.pdf");
        assertThat(new PdfUpload(PDF, " docs/cv.pdf ", null).fileName()).isEqualTo("cv.pdf");
        assertThat(new PdfUpload(PDF, null, null).fileName()).isEmpty();
        assertThat(new PdfUpload(PDF, "x".repeat(200) + ".pdf", null).fileName()).hasSize(150);
    }
}
