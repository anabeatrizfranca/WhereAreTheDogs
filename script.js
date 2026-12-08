document.addEventListener("DOMContentLoaded", function () {
    /* COPY PAGE LINK */
    const copyButton = document.getElementById("copyPageLink");
    const copyFeedback = document.getElementById("copyFeedback");

    if (copyButton && copyFeedback) {
        copyButton.addEventListener("click", async function () {
            try {
                await navigator.clipboard.writeText(window.location.href);
                copyFeedback.textContent = "Page link copied";
            } catch (error) {
                copyFeedback.textContent = "Copy unavailable. Please copy the page URL manually.";
            }
        });
    }

    /* DEMAND LETTERS: open the device's email app with the template filled in */
    document.querySelectorAll(".demand-letter-button").forEach(function (button) {
        button.addEventListener("click", function () {
            const recipients = (button.dataset.recipients || "").trim();
            const subject = button.dataset.subject || "";
            const body = (button.dataset.body || "").replace(/\r?\n/g, "\r\n");

            if (!recipients || !subject || !body) {
                alert("This demand letter is missing its recipient, subject or message.");
                return;
            }

            // Backup copy, in case the email app cuts a long message
            if (navigator.clipboard) {
                navigator.clipboard.writeText(body).catch(function () {});
            }

            window.location.href =
                "mailto:" + recipients +
                "?subject=" + encodeURIComponent(subject) +
                "&body=" + encodeURIComponent(body);
        });
    });

    /* CONTACT FORM (Formspree) */
    const contactForm = document.getElementById("contactForm");
    const inquiryFeedback = document.getElementById("inquiryFeedback");

    if (contactForm && inquiryFeedback) {
        contactForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            if (!contactForm.reportValidity()) return;

            const submitButton = contactForm.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.innerHTML;

            submitButton.disabled = true;
            submitButton.textContent = "SENDING...";
            inquiryFeedback.textContent = "";
            inquiryFeedback.className = "inquiry-feedback";

            const formData = new FormData(contactForm);
            formData.set("_subject", "Where Are the Dogs? - " + formData.get("inquiryType"));
            formData.set("_replyto", formData.get("emailAddress"));

            try {
                const response = await fetch("https://formspree.io/f/xpppnygb", {
                    method: "POST",
                    body: formData,
                    headers: { Accept: "application/json" }
                });

                if (!response.ok) throw new Error("Submission failed: " + response.status);

                inquiryFeedback.textContent =
                    "Your inquiry has been sent successfully. Thank you for contacting us!";
                inquiryFeedback.classList.add("success");
                contactForm.reset();
                alert("Your message was sent successfully.");
            } catch (error) {
                console.error(error);
                inquiryFeedback.textContent = "Something went wrong. Please try again later.";
                inquiryFeedback.classList.add("error");
                alert("Something went wrong. Your message was not sent.");
            } finally {
                submitButton.disabled = false;
                submitButton.innerHTML = originalButtonText;
            }
        });
    }
});