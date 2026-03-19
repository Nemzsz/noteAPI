const API_URL = 'http://localhost:8000';
document.addEventListener('DOMContentLoaded', () => {
    loadNotes();
});
document.getElementById('noteForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('titleInput').value.trim();
    const content = document.getElementById('contentInput').value.trim();
    const is_public = document.getElementById('publicCheckbox').checked;

    if (!title || !content) return;

    try {
        const response = await fetch(`${API_URL}/notes/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, content, is_public })
        });

        if (response.ok) {
            e.target.reset();
            loadNotes();
        }
    } catch (error) {
        console.error('Ошибка:', error);
    }
});
document.getElementById('filterPublic').addEventListener('change', () => {
    loadNotes();
});
async function loadNotes() {
    const notesList = document.getElementById('notesList');
    notesList.innerHTML = '<div class="loading">Загрузка заметок...</div>';

    const onlyPublic = document.getElementById('filterPublic').checked;
    const url = onlyPublic ? `${API_URL}/notes/?is_public=true` : `${API_URL}/notes/`;

    try {
        const response = await fetch(url);
        const notes = await response.json();

        if (notes.length === 0) {
            notesList.innerHTML = '<div class="empty-state">Пусто!</div>';
            return;
        }

        notesList.innerHTML = notes.map(note => createNoteCard(note)).join('');
    } catch (error) {
        notesList.innerHTML = '<div class="empty-state">Ошибка загрузки</div>';
    }
}
function createNoteCard(note) {
    return `
        <div class="note-card" data-id="${note.id}">
            <div class="note-header">
                <h3>${escapeHtml(note.title)}</h3>
                ${note.is_public ? '<span class="note-badge">Публичная</span>' : ''}
            </div>
            <div class="note-content">${escapeHtml(note.content)}</div>
            <div class="note-footer">
                <button class="btn-icon edit" onclick="editNote(${note.id})">
                    <i class="fa-regular fa-pen-to-square"></i> Изменить
                </button>
                <button class="btn-icon delete" onclick="deleteNote(${note.id})">
                    <i class="fa-regular fa-trash-can"></i> Удалить
                </button>
            </div>
        </div>
    `;
}
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
async function deleteNote(id) {
    if (!confirm('Удалить заметку?')) return;

    try {
        const response = await fetch(`${API_URL}/notes/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadNotes();
        }
    } catch (error) {
        alert('Ошибка при удалении');
    }
}
async function editNote(id) {
    try {
        const response = await fetch(`${API_URL}/notes/${id}`);
        const note = await response.json();

        document.getElementById('editId').value = note.id;
        document.getElementById('editTitle').value = note.title;
        document.getElementById('editContent').value = note.content;
        document.getElementById('editPublic').checked = note.is_public;

        document.getElementById('editModal').classList.add('show');
    } catch (error) {
        alert('Ошибка загрузки заметки');
    }
}
function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
}
document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('editId').value;
    const title = document.getElementById('editTitle').value.trim();
    const content = document.getElementById('editContent').value.trim();
    const is_public = document.getElementById('editPublic').checked;

    try {
        const response = await fetch(`${API_URL}/notes/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, content, is_public })
        });

        if (response.ok) {
            closeEditModal();
            loadNotes();
        }
    } catch (error) {
        alert('Ошибка');
    }
});
window.addEventListener('click', (e) => {
    const modal = document.getElementById('editModal');
    if (e.target === modal) {
        closeEditModal();
    }
});