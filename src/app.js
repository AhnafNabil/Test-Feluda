import {
  STORAGE_KEY,
  addTodo,
  clearCompleted,
  filterTodos,
  parseTodos,
  remainingCount,
  removeTodo,
  serializeTodos,
  toggleTodo,
} from './store.js';

const form = document.getElementById('new-todo-form');
const input = document.getElementById('new-todo');
const list = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const remaining = document.getElementById('remaining');
const clearButton = document.getElementById('clear-completed');
const filterButtons = [...document.querySelectorAll('[data-filter]')];

let todos = load();
let filter = 'all';

function load() {
  try {
    return parseTodos(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, serializeTodos(todos));
  } catch {
    // Storage can be unavailable (private mode, quota) — keep working in memory.
  }
}

function commit(next) {
  todos = next;
  save();
  render();
}

function render() {
  const visible = filterTodos(todos, filter);

  list.replaceChildren(...visible.map(renderItem));
  emptyState.hidden = visible.length > 0;
  emptyState.textContent = todos.length === 0 ? 'Nothing here yet.' : 'No todos match this filter.';

  const left = remainingCount(todos);
  remaining.textContent = `${left} ${left === 1 ? 'item' : 'items'} left`;
  clearButton.hidden = !todos.some((todo) => todo.done);

  for (const button of filterButtons) {
    button.classList.toggle('is-active', button.dataset.filter === filter);
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
}

function renderItem(todo) {
  const item = document.createElement('li');
  item.className = todo.done ? 'todo is-done' : 'todo';

  const label = document.createElement('label');
  label.className = 'todo-label';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = todo.done;
  checkbox.addEventListener('change', () => commit(toggleTodo(todos, todo.id)));

  const text = document.createElement('span');
  text.className = 'todo-text';
  text.textContent = todo.text;

  label.append(checkbox, text);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'delete';
  remove.textContent = '×';
  remove.title = 'Delete todo';
  remove.setAttribute('aria-label', `Delete "${todo.text}"`);
  remove.addEventListener('click', () => commit(removeTodo(todos, todo.id)));

  item.append(label, remove);
  return item;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const next = addTodo(todos, input.value);
  if (next === todos) return;
  input.value = '';
  commit(next);
});

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    render();
  });
}

clearButton.addEventListener('click', () => commit(clearCompleted(todos)));

render();
