import { describe, expect, it } from "vitest";
import { AppError } from "./AppError.js";

describe("AppError", () => {
    it("stores the message and default error details", () => {
        const error = new AppError("Something went wrong");

        expect(error).toBeInstanceOf(Error);
        expect(error.message).toBe("Something went wrong");
        expect(error.status).toBe(500);
        expect(error.type).toBe("Server Error");
    });

    it("stores a custom message, status and type", () => {
        const error = new AppError("Custom failure message", 404, "Custom Error Type");

        expect(error.message).toBe("Custom failure message");
        expect(error.status).toBe(404);
        expect(error.type).toBe("Custom Error Type");
    });
});
