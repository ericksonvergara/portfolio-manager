package com.portafolio_manager.backend.domain.visit;

public class TooManyVisitsException extends RuntimeException {

    public TooManyVisitsException() {
        super("Too many visits. Please try again later");
    }
}
