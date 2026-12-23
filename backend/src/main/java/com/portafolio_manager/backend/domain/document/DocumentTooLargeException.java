package com.portafolio_manager.backend.domain.document;

/**
 * The uploaded document exceeds the configured maximum size (HU035).
 */
public class DocumentTooLargeException extends InvalidDocumentException {

    public DocumentTooLargeException(long maxBytes) {
        super("The document exceeds the maximum size of " + (maxBytes / (1024 * 1024)) + " MB");
    }
}
