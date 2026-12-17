import test from 'node:test';
import assert from 'node:assert/strict';

import {
  addTodo,
  clearCompleted,
  filterTodos,
  parseTodos,
  remainingCount,
  removeTodo,
  serializeTodos,
  toggleTodo,
} from '../src/store.js';

test('addTodo appends a trimmed todo and ignores blank input', () => {
  const one = addTodo([], '  Buy milk  ');
  assert.equal(one.length, 1);
  assert.equal(one[0].text, 'Buy milk');
  assert.equal(one[0].done, false);

  assert.equal(addTodo(one, '   '), one);
});

test('addTodo does not mutate the previous list', () => {
  const before = [];
  const after = addTodo(before, 'Write tests');
  assert.equal(before.length, 0);
  assert.equal(after.length, 1);
  assert.notEqual(after[0].id, addTodo(after, 'Write tests')[1].id);
});

test('toggleTodo flips done state for one id only', () => {
  const todos = addTodo(addTodo([], 'a'), 'b');
  const toggled = toggleTodo(todos, todos[0].id);

  assert.equal(toggled[0].done, true);
  assert.equal(toggled[1].done, false);
  assert.equal(todos[0].done, false);
});

test('removeTodo filters out the matching id', () => {
  const todos = addTodo(addTodo([], 'a'), 'b');
  const left = removeTodo(todos, todos[0].id);

  assert.deepEqual(
    left.map((todo) => todo.text),
    ['b'],
  );
});

test('clearCompleted keeps only active todos', () => {
  const todos = addTodo(addTodo([], 'a'), 'b');
  const mixed = toggleTodo(todos, todos[0].id);

  assert.deepEqual(clearCompleted(mixed), [mixed[1]]);
});

test('filterTodos selects by filter and remainingCount counts active', () => {
  const todos = addTodo(addTodo([], 'a'), 'b');
  const mixed = toggleTodo(todos, todos[0].id);

  assert.equal(filterTodos(mixed, 'all').length, 2);
  assert.deepEqual(
    filterTodos(mixed, 'active').map((todo) => todo.text),
    ['b'],
  );
  assert.deepEqual(
    filterTodos(mixed, 'completed').map((todo) => todo.text),
    ['a'],
  );
  assert.equal(remainingCount(mixed), 1);
});

test('parseTodos round-trips serialized todos', () => {
  const todos = addTodo([], 'persist me');
  assert.deepEqual(parseTodos(serializeTodos(todos)), todos);
});

test('parseTodos falls back to an empty list for bad input', () => {
  assert.deepEqual(parseTodos(null), []);
  assert.deepEqual(parseTodos('not json'), []);
  assert.deepEqual(parseTodos('{"a":1}'), []);
  assert.deepEqual(parseTodos('[{"id":1}]'), []);
});
