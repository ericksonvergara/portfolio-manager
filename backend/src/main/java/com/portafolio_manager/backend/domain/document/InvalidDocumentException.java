package com.portafolio_manager.backend.domain.document;

/**
 * The uploaded file is not an accepted document: empty, wrong extension, wrong declared type, or a
 * content that is not a PDF (HU035).
 */
public class InvalidDocumentException extends RuntimeException {

    public InvalidDocumentException(String message) {
        super(message);
    }
}
