# Tests

Release 0.1 currently has a static frontend and a small API health scaffold.

Suggested checks before each release:
- Open `index.html` on desktop and mobile widths.
- Verify navigation between Workspace, Library, Study Studio and Settings.
- Create, search and remove a note in the Library.
- Confirm the chat preview never claims a live model response.
- Run the backend and check `GET /health`.
- Confirm no credentials or private documents are committed.
