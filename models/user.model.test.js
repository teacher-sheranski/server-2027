import { describe, expect, it, vi } from "vitest";

vi.mock("bcrypt", () => ({
    default: {
        compare: vi.fn(),
    },
}));

import bcrypt from "bcrypt";
import User from "./user.model.js";

describe("User model schema and methods", () => {
    it("defaults the role to user and limits the role enum", () => {
        expect(User.schema.path("role").defaultValue).toBe("user");
        expect(User.schema.path("role").enumValues).toEqual(["admin", "user"]);
    });

    it("compares a supplied password through bcrypt", async () => {
        bcrypt.compare.mockResolvedValue(true);
        const user = new User({ password: "hashed-password" });
        const log = vi.spyOn(console, "log").mockImplementation(() => {});

        try {
            await expect(user.comparePassword("plain-password")).resolves.toBe(true);
            expect(bcrypt.compare).toHaveBeenCalledWith(
                "plain-password",
                "hashed-password",
            );
        } finally {
            log.mockRestore();
        }
    });
});
