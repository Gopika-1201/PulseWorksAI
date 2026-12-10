import assert from "node:assert/strict";
import test from "node:test";
import sum from "./sum.js";

test('adds 1 + 2 to equal 3', () => {
  assert.equal(sum(1, 2), 3);
});

test('adds 0 + 1 to equal 1', () => {
  assert.equal(sum(0, 1), 1);
});

test('adds 1 + 0 to equal 1', () => {
  assert.equal(sum(1, 0), 1);
});

test('adds 5 + (-2) to equal 3', () => {
  assert.equal(sum(5, -2), 3);
});

test('adds -5 + (-2) to equal -7', () => {
  assert.equal(sum(-5, -2), -7);
});

test('adds -5 + 2 to equal -3', () => {
  assert.equal(sum(-5, 2), -3);
});

