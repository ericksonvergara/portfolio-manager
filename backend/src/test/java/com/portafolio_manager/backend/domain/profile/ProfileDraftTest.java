package com.portafolio_manager.backend.domain.profile;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.Year;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ProfileDraftTest {

    private static final List<SocialLink> LINKS = List.of(
            new SocialLink(SocialPlatform.GITHUB, "https://github.com/ericksonvergara"),
            new SocialLink(SocialPlatform.LINKEDIN, "https://www.linkedin.com/in/erickson")
    );

    @Test
    void shouldTrimTheTextAndTreatABlankLocationAsNotSet() {
        ProfileDraft draft = new ProfileDraft(
                "  Erickson Vergara ", " Desarrollador ", "  ", " Presentación ", " contacto@example.com ", "  ", LINKS, true, 2019);

        assertThat(draft.fullName()).isEqualTo("Erickson Vergara");
        assertThat(draft.headline()).isEqualTo("Desarrollador");
        assertThat(draft.summary()).isNull();
        assertThat(draft.about()).isEqualTo("Presentación");
        assertThat(draft.email()).isEqualTo("contacto@example.com");
        assertThat(draft.location()).isNull();
        assertThat(draft.socialLinks()).containsExactlyElementsOf(LINKS);
        assertThat(draft.available()).isTrue();
        assertThat(draft.careerStartYear()).isEqualTo(2019);
    }

    @Test
    void shouldAcceptACareerStartYearFrom1950UntilTheCurrentYear() {
        int currentYear = Year.now().getValue();

        assertThat(year(null).careerStartYear()).isNull();
        assertThat(year(1950).careerStartYear()).isEqualTo(1950);
        assertThat(year(currentYear).careerStartYear()).isEqualTo(currentYear);
        assertThatThrownBy(() -> year(1949))
                .isInstanceOf(InvalidProfileException.class)
                .hasMessage("careerStartYear must be between 1950 and the current year");
        assertThatThrownBy(() -> year(currentYear + 1))
                .hasMessage("careerStartYear must be between 1950 and the current year");
    }

    @Test
    void shouldRequireTheNameTheHeadlineTheAboutAndTheEmail() {
        assertThatThrownBy(() -> draft(" ", "contacto@example.com"))
                .isInstanceOf(InvalidProfileException.class)
                .hasMessage("fullName must not be blank");
        assertThatThrownBy(() -> new ProfileDraft("Erickson", "", null, "Presentación", "a@example.com", null, List.of(), false, null))
                .hasMessage("headline must not be blank");
        assertThatThrownBy(() -> new ProfileDraft("Erickson", "Titular", null, null, "a@example.com", null, List.of(), false, null))
                .hasMessage("about must not be blank");
        assertThatThrownBy(() -> draft("Erickson", null)).hasMessage("email must not be blank");
    }

    @ParameterizedTest
    @ValueSource(strings = {"contacto", "contacto@", "@example.com", "contacto@example", "con tacto@example.com",
            "a@b@example.com", "contacto@example."})
    void shouldRejectAnInvalidEmail(String email) {
        assertThatThrownBy(() -> draft("Erickson", email))
                .isInstanceOf(InvalidProfileException.class)
                .hasMessage("email must be a valid email address");
    }

    @ParameterizedTest
    @ValueSource(strings = {"contacto@example.com", "erickson.vergara+portafolio@mail.example.co"})
    void shouldAcceptAValidEmail(String email) {
        assertThat(draft("Erickson", email).email()).isEqualTo(email);
    }

    @Test
    void shouldLimitTheLengthOfTheText() {
        assertThatThrownBy(() -> draft("x".repeat(101), "contacto@example.com"))
                .hasMessage("fullName must be at most 100 characters");
        assertThatThrownBy(() -> new ProfileDraft(
                "Erickson", "Titular", null, "x".repeat(2001), "contacto@example.com", null, List.of(), false, null))
                .hasMessage("about must be at most 2000 characters");
        assertThatThrownBy(() -> new ProfileDraft(
                "Erickson", "Titular", null, "Presentación", "contacto@example.com", "x".repeat(101), List.of(), false, null))
                .hasMessage("location must be at most 100 characters");
        assertThatThrownBy(() -> new ProfileDraft(
                "Erickson", "Titular", "x".repeat(201), "Presentación", "contacto@example.com", null, List.of(), false, null))
                .hasMessage("summary must be at most 200 characters");
    }

    @Test
    void shouldAcceptOneWebLinkPerPlatform() {
        List<SocialLink> repeated = List.of(
                new SocialLink(SocialPlatform.GITHUB, "https://github.com/uno"),
                new SocialLink(SocialPlatform.GITHUB, "https://github.com/dos"));
        assertThatThrownBy(() -> links(repeated))
                .isInstanceOf(InvalidProfileException.class)
                .hasMessage("Only one link per platform is allowed: GITHUB");

        assertThatThrownBy(() -> links(List.of(new SocialLink(SocialPlatform.WEBSITE, "javascript:alert(1)"))))
                .hasMessage("WEBSITE link must be a valid http or https URL");
        assertThatThrownBy(() -> links(List.of(new SocialLink(SocialPlatform.X, "https://x.com/" + "a".repeat(500)))))
                .hasMessage("X link must be a valid http or https URL");
    }

    private static ProfileDraft draft(String fullName, String email) {
        return new ProfileDraft(fullName, "Titular", null, "Presentación", email, null, List.of(), false, null);
    }

    private static ProfileDraft year(Integer careerStartYear) {
        return new ProfileDraft(
                "Erickson", "Titular", null, "Presentación", "contacto@example.com", null, List.of(), false, careerStartYear);
    }

    private static ProfileDraft links(List<SocialLink> links) {
        return new ProfileDraft("Erickson", "Titular", null, "Presentación", "contacto@example.com", null, links, false, null);
    }
}
