// Generate a persistent session ID for anonymous reactions
const SESSION_KEY = 'nablog_session_id';
export function getSessionId() {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem(SESSION_KEY, id);
    }
    return id;
}
