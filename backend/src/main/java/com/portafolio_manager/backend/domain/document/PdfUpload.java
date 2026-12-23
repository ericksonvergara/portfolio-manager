package com.portafolio_manager.backend.domain.document;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Locale;
import java.util.Objects;

/**
 * A PDF file sent by the administrator, such as the CV (HU035), before it is stored. Not a record:
 * a record compares arrays by reference, and the content is an array.
 */
public final class PdfUpload {

    public static final String MIME_TYPE = "application/pdf";

    /** Every PDF file starts with these bytes. */
    private static final byte[] SIGNATURE = "%PDF-".getBytes(StandardCharsets.US_ASCII);

    /** Same length as the audit trail keeps for the name of an element. */
    private static final int MAX_NAME_LENGTH = 150;

    private final byte[] content;
    private final String originalFilename;
    private final String contentType;

    public PdfUpload(byte[] content, String originalFilename, String contentType) {
        this.content = Objects.requireNonNull(content, "content must not be null");
        this.originalFilename = originalFilename;
        this.contentType = contentType;
    }

    public byte[] content() {
        return content;
    }

    /**
     * Checks the size, the extension, the declared type and the real content: a file renamed to
     * .pdf is rejected because it does not start with the PDF signature.
     */
    public void validate(long maxBytes) {
        if (content.length == 0) {
            throw new InvalidDocumentException("The file is empty");
        }
        if (content.length > maxBytes) {
            throw new DocumentTooLargeException(maxBytes);
        }
        if (!fileName().toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new InvalidDocumentException("Only PDF files are allowed");
        }
        if (content.length < SIGNATURE.length
                || !Arrays.equals(content, 0, SIGNATURE.length, SIGNATURE, 0, SIGNATURE.length)) {
            throw new InvalidDocumentException("The file content is not a PDF document");
        }
        if (!MIME_TYPE.equals(contentType == null ? "" : contentType.toLowerCase(Locale.ROOT))) {
            throw new InvalidDocumentException("The file type does not match its content");
        }
    }

    /** The name the file had on the administrator's computer, without any folder, for the audit trail. */
    public String fileName() {
        String name = originalFilename == null ? "" : originalFilename.strip();
        name = name.substring(Math.max(name.lastIndexOf('/'), name.lastIndexOf('\\')) + 1);
        return name.length() > MAX_NAME_LENGTH ? name.substring(0, MAX_NAME_LENGTH) : name;
    }
}
