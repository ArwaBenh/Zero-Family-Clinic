
(function () {
  "use strict";

  const form = document.getElementById("nutritionForm");
  const progressBar = document.getElementById("progressBar");
  const progressFill = document.getElementById("progressFill");
  const progressText = document.getElementById("progressText");
  const successMessage = document.getElementById("successMessage");
  const resetButton = document.getElementById("resetButton");
  const recordedWeightChange = document.getElementById("recordedWeightChange");

  // Save form using Flask API
  async function saveSubmission(data) {
    const response = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error("Could not save the form");
    }

    return response.json();
  }

  // Show or hide conditional fields
  function updateConditionalFields() {
    const conditions = [
      ["weightLossDetailsField", "unplannedWeightLoss", "Yes"],
      ["appetiteDetailsField", "appetite", "Less than before"],
      ["chewingDetailsField", "problemsChewing", "Yes"],
      ["fallCountField", "fallLastSixMonths", "Yes"]
    ];

    conditions.forEach(([fieldId, name, value]) => {
      const field = document.getElementById(fieldId);
      if (!field) return;

      const selected = form.querySelector(
        `input[name="${name}"]:checked`
      );

      const show = selected && selected.value === value;

      field.hidden = !show;

      field.querySelectorAll("input, textarea, select").forEach(control => {
        control.disabled = !show;
        control.required = show && name === "fallLastSixMonths";

        if (!show) control.value = "";
      });
    });
  }

  // Update progress bar
  function updateProgress() {
    const required = Array.from(
      form.querySelectorAll("[required]")
    ).filter(control => !control.disabled);

    const completed = required.filter(control => {
      if (control.type === "radio") {
        return form.querySelector(
          `input[name="${control.name}"]:checked`
        );
      }
      return control.value.trim() !== "";
    });

    const percentage = required.length
      ? Math.round(completed.length / required.length * 100)
      : 0;

    progressFill.style.width = percentage + "%";
    progressBar.setAttribute("aria-valuenow", percentage);
    progressText.textContent =
      `${completed.length} of ${required.length} required fields completed`;
  }

  // Calculate weight change
  function updateWeightChange() {
    const current = Number(form.elements.weightToday.value);
    const previous = Number(form.elements.weightSixMonthsAgo.value);

    if (current > 0 && previous > 0) {
      const difference = current - previous;
      recordedWeightChange.textContent =
        `Recorded change: ${difference.toFixed(1)} kg since 6 months ago.`;
    } else {
      recordedWeightChange.textContent = "";
    }
  }

  // Collect form data
  function collectFormData() {
    return {
      ...Object.fromEntries(new FormData(form).entries()),
      submissionId: Date.now().toString(),
      submittedAt: new Date().toISOString()
    };
  }

  // Update fields when user changes an answer
  form.addEventListener("input", () => {
    updateConditionalFields();
    updateProgress();
    updateWeightChange();
  });

  form.addEventListener("change", () => {
    updateConditionalFields();
    updateProgress();
    updateWeightChange();
  });

  // Submit form
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;

    try {
      await saveSubmission(collectFormData());

      form.reset();
      successMessage.hidden = false;

      updateConditionalFields();
      updateProgress();
      updateWeightChange();

    } catch (error) {
      alert("The server could not save the form. Please try again.");
      console.error(error);

    } finally {
      submitButton.disabled = false;
    }
  });

  // Reset form
  resetButton.addEventListener("click", () => {
    if (confirm("Reset the form?")) {
      form.reset();
      successMessage.hidden = true;

      updateConditionalFields();
      updateProgress();
      updateWeightChange();
    }
  });

  updateConditionalFields();
  updateProgress();
  updateWeightChange();

})();
