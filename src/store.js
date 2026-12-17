// Pure todo logic. Every function returns a new array so callers can diff state.

export const STORAGE_KEY = 'todos.v1';

function nextId() {
  // crypto.randomUUID needs a secure context, which file:// pages lack.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function addTodo(todos, text) {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  return [...todos, { id: nextId(), text: trimmed, done: false }];
}

export function toggleTodo(todos, id) {
  return todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo));
}

export function removeTodo(todos, id) {
  return todos.filter((todo) => todo.id !== id);
}

export function clearCompleted(todos) {
  return todos.filter((todo) => !todo.done);
}

export function filterTodos(todos, filter) {
  if (filter === 'active') return todos.filter((todo) => !todo.done);
  if (filter === 'completed') return todos.filter((todo) => todo.done);
  return todos;
}

export function remainingCount(todos) {
  return todos.filter((todo) => !todo.done).length;
}

export function parseTodos(raw) {
  try {
    const parsed = JSON.parse(raw ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (todo) =>
        todo &&
        typeof todo.id === 'string' &&
        typeof todo.text === 'string' &&
        typeof todo.done === 'boolean',
    );
  } catch {
    return [];
  }
}

export function serializeTodos(todos) {
  return JSON.stringify(todos);
}
