
from flask import Flask, request, jsonify, send_from_directory
import sqlite3
from pathlib import Path
from datetime import datetime

app = Flask(__name__)
DB = Path(__file__).parent / "clinic.db"

FIELDS = [
    "submissionId", "submittedAt", "fullName", "dateOfBirth",
    "patientFile", "visitDate", "livesWith", "heightCm",
    "weightToday", "weightSixMonthsAgo", "unplannedWeightLoss",
    "weightLossDetails", "mealsPerDay", "appetite",
    "appetiteDetails", "eggsPerWeek", "meatPerWeek",
    "fishPerWeek", "lentilsBeansPerWeek", "dairyPerDay",
    "waterGlassesPerDay", "problemsChewing", "chewingDetails",
    "supplements", "walking", "fallLastSixMonths", "fallCount",
    "smartInsole", "medicines", "daylightTime",
    "dietitianNotes", "dietitianName", "signature"
]

COLUMNS = [
    "submission_id", "submitted_at", "full_name", "date_of_birth",
    "patient_file", "visit_date", "lives_with", "height_cm",
    "weight_today", "weight_six_months_ago", "unplanned_weight_loss",
    "weight_loss_details", "meals_per_day", "appetite",
    "appetite_details", "eggs_per_week", "meat_per_week",
    "fish_per_week", "lentils_beans_per_week", "dairy_per_day",
    "water_glasses_per_day", "problems_chewing", "chewing_details",
    "supplements", "walking", "fall_last_six_months", "fall_count",
    "smart_insole", "medicines", "daylight_time",
    "dietitian_notes", "dietitian_name", "signature"
]

# Convertir les données Python vers les noms de la base
def to_database(data):
    return {
        column: data.get(field)
        for field, column in zip(FIELDS, COLUMNS)
    }

# Convertir les données de la base vers les noms utilisés par JavaScript
def to_frontend(row):
    return {
        field: row[column]
        for field, column in zip(FIELDS, COLUMNS)
    }

@app.route("/")
def home():
    return send_from_directory(".", "index.html")


@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory(".", filename)

@app.route("/api/submissions", methods=["POST", "GET", "DELETE"])
def submissions():

    with sqlite3.connect(DB) as conn:
        conn.row_factory = sqlite3.Row

        # POST : enregistrer un formulaire
        if request.method == "POST":
            data = request.get_json(silent=True)

            if not isinstance(data, dict):
                return jsonify({"error": "Invalid data"}), 400

            data["submittedAt"] = data.get("submittedAt") or datetime.now().astimezone().isoformat()

            record = to_database(data)

            columns = ", ".join(COLUMNS)
            placeholders = ", ".join(["?"] * len(COLUMNS))

            conn.execute(
                f"INSERT INTO submissions ({columns}) VALUES ({placeholders})",
                list(record.values())
            )

            return jsonify({"success": True})

        # GET : afficher les formulaires
        elif request.method == "GET":
            rows = conn.execute(
                "SELECT * FROM submissions ORDER BY submitted_at DESC, id DESC LIMIT 200"
            ).fetchall()

            return jsonify([to_frontend(row) for row in rows])

        # DELETE : supprimer les formulaires
        elif request.method == "DELETE":
            conn.execute("DELETE FROM submissions")
            return jsonify({"success": True})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
