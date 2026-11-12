"""A simple to-do list app built with Streamlit, using a JSON file as the database."""

import json
import os
import uuid
from pathlib import Path

import streamlit as st

# The "database": a JSON file that sits next to this script.
DB_PATH = Path(__file__).parent / "todos.json"


def load_todos() -> list[dict]:
    """Read all to-dos from the JSON file. Returns an empty list if the file doesn't exist yet."""
    if not DB_PATH.exists():
        return []
    try:
        return json.loads(DB_PATH.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        st.error(f"{DB_PATH.name} is not valid JSON. Fix or delete it to start fresh.")
        st.stop()


def save_todos(todos: list[dict]) -> None:
    """Write all to-dos to the JSON file.

    We write to a temporary file first, then rename it over the real one. The rename is
    atomic, so a crash mid-save can never leave a half-written database.
    """
    tmp_path = DB_PATH.with_suffix(".json.tmp")
    tmp_path.write_text(json.dumps(todos, indent=2), encoding="utf-8")
    os.replace(tmp_path, DB_PATH)


# --- Actions (each one: load, change, save) ---------------------------------------------

def add_todo() -> None:
    title = st.session_state.new_title.strip()
    if not title:
        return
    todos = load_todos()
    todos.append({"id": uuid.uuid4().hex, "title": title, "done": False})
    save_todos(todos)
    st.session_state.new_title = ""  # clear the text box


def toggle_todo(todo_id: str) -> None:
    todos = load_todos()
    for todo in todos:
        if todo["id"] == todo_id:
            todo["done"] = not todo["done"]
    save_todos(todos)


def delete_todo(todo_id: str) -> None:
    save_todos([t for t in load_todos() if t["id"] != todo_id])


def clear_completed() -> None:
    save_todos([t for t in load_todos() if not t["done"]])


# --- Page ---------------------------------------------------------------------------------

st.set_page_config(page_title="To-Do List", page_icon="✅")
st.title("✅ To-Do List")

st.text_input(
    "Add a task",
    key="new_title",
    placeholder="What do you need to do? (press Enter to add)",
    on_change=add_todo,
)

todos = load_todos()

if not todos:
    st.info("Nothing to do yet. Add your first task above.")
else:
    for todo in todos:
        check_col, delete_col = st.columns([0.9, 0.1])
        with check_col:
            label = f"~~{todo['title']}~~" if todo["done"] else todo["title"]
            st.checkbox(
                label,
                value=todo["done"],
                key=f"done_{todo['id']}",
                on_change=toggle_todo,
                args=(todo["id"],),
            )
        with delete_col:
            st.button("🗑️", key=f"del_{todo['id']}", on_click=delete_todo, args=(todo["id"],), help="Delete")

    done_count = sum(t["done"] for t in todos)
    st.divider()
    left, right = st.columns([0.7, 0.3])
    left.caption(f"{done_count} of {len(todos)} done")
    right.button("Clear completed", on_click=clear_completed, disabled=done_count == 0)
