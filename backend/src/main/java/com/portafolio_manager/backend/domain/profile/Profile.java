package com.portafolio_manager.backend.domain.profile;

import java.util.List;
import java.util.Objects;

/**
 * Public profile of the portfolio owner. The summary, the photo, the location and the CV are optional;
 * {@code available} shows the availability badge (HU035). The year the career started is optional too:
 * the years of experience are calculated from it (HU034).
 */
public record Profile(
        String fullName,
        String headline,
        String summary,
        String about,
        String photoUrl,
        String email,
        String location,
        List<SocialLink> socialLinks,
        boolean available,
        String cvUrl,
        Integer careerStartYear
) {

    public Profile {
        Objects.requireNonNull(fullName, "fullName must not be null");
        Objects.requireNonNull(headline, "headline must not be null");
        Objects.requireNonNull(about, "about must not be null");
        Objects.requireNonNull(email, "email must not be null");
        socialLinks = List.copyOf(Objects.requireNonNull(socialLinks, "socialLinks must not be null"));
    }
}
