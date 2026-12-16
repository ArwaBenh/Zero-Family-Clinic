
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const select = $("patientSelect");

  let records = [];
  let stepsData = {};

  const sections = [
    ["Patient information", [
      ["fullName", "Full name"],
      ["dateOfBirth", "Date of birth"],
      ["patientFile", "Patient file"],
      ["livesWith", "Lives with"],
      ["visitDate", "Date of visit"]
    ]],
    ["Nutrition details", [
      ["heightCm", "Height (cm)"],
      ["weightToday", "Weight today (kg)"],
      ["weightSixMonthsAgo", "Weight 6 months ago (kg)"],
      ["unplannedWeightLoss", "Unplanned weight loss"],
      ["weightLossDetails", "Weight loss details"],
      ["mealsPerDay", "Meals per day"],
      ["appetite", "Appetite"],
      ["appetiteDetails", "Appetite details"],
      ["eggsPerWeek", "Eggs per week"],
      ["meatPerWeek", "Meat per week"],
      ["fishPerWeek", "Fish per week"],
      ["lentilsBeansPerWeek", "Lentils/beans per week"],
      ["dairyPerDay", "Dairy per day"],
      ["waterGlassesPerDay", "Water per day (glasses)"],
      ["problemsChewing", "Problems chewing"],
      ["chewingDetails", "Chewing details"],
      ["supplements", "Supplements"]
    ]],
    ["Activity and health", [
      ["walking", "Walking"],
      ["fallLastSixMonths", "Fall in the last 6 months"],
      ["fallCount", "Number of falls"],
      ["smartInsole", "Uses a smart insole"],
      ["medicines", "Medicines"],
      ["daylightTime", "Time outside in daylight"]
    ]],
    ["For the dietitian", [
      ["dietitianNotes", "Notes"],
      ["dietitianName", "Dietitian name"],
      ["signature", "Signature"]
    ]]
  ];

  // Create HTML elements
  function make(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  }

  // Get patient identifier
  function getPatientKey(r) {
    return r.patientFile || r.submissionId;
  }

  // Load patient data from Flask
  async function load() {
    const response = await fetch("/api/submissions");

    if (!response.ok) {
      throw new Error("Loading failed");
    }

    return response.json();
  }

  // Three alert rules
  function getAlerts(r) {
    const alerts = [];

    const current = Number(r.weightToday);
    const previous = Number(r.weightSixMonthsAgo);

    if (current > 0 && previous > 0) {
      const loss = ((previous - current) / previous) * 100;

      if (loss >= 5) {
        alerts.push(
          `Weight loss: ${loss.toFixed(1)}% in 6 months.`
        );
      }
    }

    if (r.unplannedWeightLoss === "Yes") {
      alerts.push("Unplanned weight loss reported.");
    }

    if (r.appetite === "Less than before") {
      alerts.push("Decreased appetite.");
    }

    return alerts;
  }

  // Display selected patient
  function showRecord() {
    const r = records[Number(select.value)];

    if (!r) return;

    // Reset previous patient's activity display
    $("stepsSection").hidden = true;
    $("stepsSummary").replaceChildren();
    $("stepsMonthly").replaceChildren();
    $("stepsEvents").replaceChildren();

    const patientKey = getPatientKey(r);

    if (stepsData[patientKey]) {
      displaySteps(stepsData[patientKey]);

      $("stepsMessage").textContent =
        "Activity data loaded for this patient.";
    } else {
      $("stepsMessage").textContent =
        "No activity data available for this patient.";
    }

    // Display alerts
    const alerts = getAlerts(r);

    $("alertList").replaceChildren(
      ...(alerts.length
        ? alerts.map(a => make("li", a))
        : [make("li", "No flags from these answers.")]
      )
    );

    // Display patient information
    $("cards").replaceChildren();

    sections.forEach(([title, fields]) => {
      const card = make("section", "");
      card.className = "form-card";

      const list = make("dl", "");

      fields.forEach(([key, label]) => {
        list.append(
          make("dt", label),
          make("dd", r[key] ?? "—")
        );
      });

      card.append(make("h2", title), list);
      $("cards").append(card);
    });
  }

  // Refresh patient list
  async function refresh() {
    try {
      records = await load();

      const latest = new Map();

      records.forEach(r => {
        const key = getPatientKey(r);

        if (!key) return;

        if (!latest.has(key)) {
          latest.set(key, r);
        }
      });

      records = Array.from(latest.values());

      select.replaceChildren();

      records.forEach((r, index) => {
        const option = make(
          "option",
          `${r.fullName || "Unnamed"} (${r.patientFile || "No file"})`
        );

        option.value = index;
        select.append(option);
      });

      select.disabled = records.length === 0;
      $("emptyMessage").hidden = records.length > 0;
      $("record").hidden = records.length === 0;
      $("clearButton").hidden = records.length === 0;

      if (records.length > 0) {
        select.value = "0";
        showRecord();
      } else {
        $("alertList").replaceChildren();
        $("cards").replaceChildren();
        $("stepsSection").hidden = true;
        $("stepsMessage").textContent =
          "No activity data available for this patient.";
      }

    } catch (error) {
      console.error(error);

      $("emptyMessage").hidden = false;
      $("record").hidden = true;
      $("clearButton").hidden = true;

      $("emptyMessage").textContent =
        "Could not load patient data.";
    }
  }

  // Read CSV rows
  function parseCSV(text) {
    const lines = text.trim().split(/\r?\n/);

    if (lines.length < 2) {
      throw new Error("The CSV file is empty.");
    }

    function splitLine(line) {
      const values = [];
      let value = "";
      let insideQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
          if (insideQuotes && line[i + 1] === '"') {
            value += '"';
            i++;
          } else {
            insideQuotes = !insideQuotes;
          }
        } else if (char === "," && !insideQuotes) {
          values.push(value.trim());
          value = "";
        } else {
          value += char;
        }
      }

      values.push(value.trim());

      return values;
    }

    const headers = splitLine(lines[0]);

    return lines.slice(1)
      .filter(line => line.trim() !== "")
      .map(line => {
        const values = splitLine(line);
        const row = {};

        headers.forEach((header, index) => {
          row[header] = values[index] ?? "";
        });

        return row;
      });
  }

  // Calculate and display activity statistics
  function displaySteps(rows) {
    const recorded = rows.filter(row =>
      Number(row.insole_worn_h) > 0 &&
      row.steps !== "" &&
      Number.isFinite(Number(row.steps))
    );

    if (recorded.length === 0) {
      throw new Error(
        "No recorded step data found in this file."
      );
    }

    const steps = recorded.map(row => Number(row.steps));

    const average = steps.reduce(
      (sum, value) => sum + value, 0
    ) / steps.length;

    const highest = Math.max(...steps);
    const lowest = Math.min(...steps);

    // Summary cards
    const summary = $("stepsSummary");
    summary.replaceChildren();

    const values = [
      ["Average steps", Math.round(average).toLocaleString()],
      ["Highest steps", highest.toLocaleString()],
      ["Lowest steps", lowest.toLocaleString()],
      ["Days with data", `${recorded.length} / ${rows.length}`]
    ];

    values.forEach(([label, value]) => {
      const card = make("div", "");
      card.className = "step-stat";

      card.append(
        make("p", label),
        make("strong", value)
      );

      summary.append(card);
    });

    // Monthly averages
    const monthly = {};

    recorded.forEach(row => {
      const month = row.date.slice(0, 7);

      if (!monthly[month]) {
        monthly[month] = {
          total: 0,
          count: 0
        };
      }

      monthly[month].total += Number(row.steps);
      monthly[month].count++;
    });

    const monthlyTable = document.createElement("table");
    monthlyTable.className = "steps-table";

    const header = document.createElement("tr");

    header.append(
      make("th", "Month"),
      make("th", "Average steps")
    );

    monthlyTable.append(header);

    Object.keys(monthly).sort().forEach(month => {
      const data = monthly[month];

      const averageSteps = Math.round(
        data.total / data.count
      );

      const tr = document.createElement("tr");

      tr.append(
        make("td", month),
        make("td", averageSteps.toLocaleString())
      );

      monthlyTable.append(tr);
    });

    $("stepsMonthly").replaceChildren(monthlyTable);

    // Recorded health events
    const events = rows.filter(row =>
      row.event && row.event.trim() !== ""
    );

    $("stepsEvents").replaceChildren();

    if (events.length === 0) {
      $("stepsEvents").append(
        make("li", "No events recorded.")
      );
    } else {
      events.forEach(row => {
        $("stepsEvents").append(
          make("li", `${row.date}: ${row.event}`)
        );
      });
    }

    $("stepsSection").hidden = false;
  }

  // Import CSV button
  $("importStepsButton").addEventListener("click", () => {
    const r = records[Number(select.value)];

    if (!r) {
      alert("Please select a patient first.");
      return;
    }

    $("stepsFile").click();
  });

  // Process selected CSV file
  $("stepsFile").addEventListener("change", async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    try {
      if (!file.name.toLowerCase().endsWith(".csv")) {
        throw new Error("Please select a CSV file.");
      }

      const r = records[Number(select.value)];

      if (!r) {
        throw new Error("Please select a patient first.");
      }

      const patientKey = getPatientKey(r);

      if (!patientKey) {
        throw new Error("Patient identifier is missing.");
      }

      const text = await file.text();
      const rows = parseCSV(text);

      // Check the required CSV columns
      const requiredColumns = [
        "date",
        "insole_worn_h",
        "steps",
        "event"
      ];

      if (!requiredColumns.every(column =>
        Object.prototype.hasOwnProperty.call(rows[0], column)
      )) {
        throw new Error("CSV file has an invalid format.");
      }

      // Associate CSV with selected patient
      stepsData[patientKey] = rows;

      displaySteps(rows);

      $("stepsMessage").textContent =
        `Successfully imported for ${r.fullName || "this patient"}.`;

    } catch (error) {
      console.error(error);

      $("stepsSection").hidden = true;
      $("stepsMessage").textContent = error.message;
    }

    // Allow importing the same file again
    event.target.value = "";
  });

  // Change selected patient
  select.addEventListener("change", showRecord);

  // Delete all submissions
  $("clearButton").addEventListener("click", async () => {
    if (!confirm("Delete all saved forms?")) return;

    try {
      const response = await fetch("/api/submissions", {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      stepsData = {};

      await refresh();

    } catch (error) {
      console.error(error);
      alert("Could not clear data.");
    }
  });

  // Start dashboard
  refresh();

})();
