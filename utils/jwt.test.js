import { describe, expect, it } from "vitest";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { createToken } from "./jwt.js";

describe("createToken", () => {
    it("creates a signed token containing the user ID and role", () => {
        const user = { _id: "user-1", role: "admin" };
        const token = createToken(user);

        expect(jwt.verify(token, env.JWT_SECRET)).toMatchObject({
            userId: "user-1",
            role: "admin",
        });
    });
});
