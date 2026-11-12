"""Workout tracker: log workouts (date, exercise, sets, reps) to a JSON file."""

import json
import os
from datetime import date
from pathlib import Path

import pandas as pd
import streamlit as st

# The data file lives next to this script, no matter where you run it from.
DATA_FILE = Path(__file__).parent / "workouts.json"


def load_workouts() -> list[dict]:
    """Read all saved workouts. Returns an empty list if there is no file yet."""
    if not DATA_FILE.exists():
        return []
    try:
        return json.loads(DATA_FILE.read_text())
    except json.JSONDecodeError:
        st.error(f"{DATA_FILE.name} is not valid JSON. Fix or delete it to continue.")
        st.stop()


def save_workouts(workouts: list[dict]) -> None:
    """Write workouts safely: write a temp file, then swap it in."""
    tmp = DATA_FILE.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(workouts, indent=2))
    os.replace(tmp, DATA_FILE)


st.set_page_config(page_title="Workout Tracker", page_icon="🏋️")
st.title("🏋️ Workout Tracker")

workouts = load_workouts()

# --- Log a new workout ---
with st.form("log_workout", clear_on_submit=True):
    st.subheader("Log a workout")
    workout_date = st.date_input("Date", value=date.today())
    exercise = st.text_input("Exercise", placeholder="e.g. Squat")
    col1, col2, col3 = st.columns(3)
    sets = col1.number_input("Sets", min_value=1, max_value=100, value=3, step=1)
    reps = col2.number_input("Reps", min_value=1, max_value=1000, value=10, step=1)
    weight = col3.number_input(
        "Weight (lb)",
        min_value=0.0,
        max_value=2000.0,
        value=0.0,
        step=2.5,
        format="%.1f",
        help="Optional. Leave at 0 for bodyweight exercises.",
    )
    submitted = st.form_submit_button("Save workout")

if submitted:
    if not exercise.strip():
        st.warning("Please enter an exercise name.")
    else:
        workouts.append(
            {
                "date": workout_date.isoformat(),
                "exercise": exercise.strip(),
                "sets": int(sets),
                "reps": int(reps),
                # Optional: store null (no value) instead of 0 for bodyweight moves.
                "weight_lbs": float(weight) if weight > 0 else None,
            }
        )
        save_workouts(workouts)
        at_weight = f" @ {weight:g} lb" if weight > 0 else ""
        st.success(f"Saved: {exercise.strip()}, {sets} x {reps}{at_weight}")

# --- Weekly volume chart ---
st.subheader("Weekly volume")
if workouts:
    df = pd.DataFrame(workouts)
    df["date"] = pd.to_datetime(df["date"])
    df["total_reps"] = df["sets"] * df["reps"]
    # Move every date back to the Monday of its week, so a week groups together.
    df["week"] = (df["date"] - pd.to_timedelta(df["date"].dt.day_of_week, unit="D")).dt.strftime("%Y-%m-%d")
    weekly = df.groupby(["week", "exercise"], as_index=False)["total_reps"].sum()
    st.bar_chart(
        weekly,
        x="week",
        y="total_reps",
        color="exercise",
        x_label="Week starting (Monday)",
        y_label="Total reps (sets × reps)",
    )
else:
    st.info("Your weekly chart will appear after you log a workout.")

# --- Show history ---
st.subheader("History")
if workouts:
    history = pd.DataFrame(workouts, columns=["date", "exercise", "sets", "reps", "weight_lbs"])
    history = history.sort_values("date", ascending=False)
    st.dataframe(
        history,
        width="stretch",
        hide_index=True,
        column_config={
            "date": "Date",
            "exercise": "Exercise",
            "sets": "Sets",
            "reps": "Reps",
            "weight_lbs": st.column_config.NumberColumn("Weight (lb)", format="%.1f"),
        },
    )
    st.caption(f"{len(workouts)} workout(s) saved in {DATA_FILE.name}")
else:
    st.info("No workouts yet. Log your first one above.")
