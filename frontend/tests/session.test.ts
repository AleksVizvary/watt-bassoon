// @vitest-environment jsdom

import { afterEach, expect, test, vi } from "vitest";
import { getOwnerToken } from "../src/utilities/session";

afterEach(function () {
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
});

test("Keeps the same user identifier between sessions", function () {
    const first = getOwnerToken();
    expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    sessionStorage.clear();
    expect(getOwnerToken()).toBe(first);
    expect(localStorage.getItem("ownerToken")).toBe(first);
});

test("Creates a new identifier when local storage is cleared", function () {
    const first = getOwnerToken();
    localStorage.clear();
    expect(getOwnerToken()).not.toBe(first);
});

test("Keeps the existing session identifier when moving to local storage", function () {
    const existing = "12345678-1234-4123-8123-123456789abc";
    sessionStorage.setItem("ownerToken", existing);

    expect(getOwnerToken()).toBe(existing);
    expect(localStorage.getItem("ownerToken")).toBe(existing);
});

test("Uses the existing local identifier when both stores have a token", function () {
    localStorage.setItem("ownerToken", "local");
    sessionStorage.setItem("ownerToken", "session");
    expect(getOwnerToken()).toBe("local");
});
