package com.portafolio_manager.backend.application.port.out.document;

/**
 * Where the uploaded documents live, such as the CV (HU035). Each file gets a unique name and a
 * public URL, like the images.
 */
public interface DocumentStoragePort {

    /** Stores the PDF under a new unique name and returns its public URL. */
    String storePdf(byte[] content);

    /** Deletes the file behind a URL returned by {@link #storePdf}; other URLs are ignored. */
    void delete(String url);
}
