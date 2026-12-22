import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Vitest does not unmount rendered components between tests by itself.
afterEach(cleanup);
