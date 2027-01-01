import { describe, expect, it } from "vitest";
import {
    registerSchema,
    signInSchema,
    updatePasswordSchema,
} from "./user.validation.js";

describe("registerSchema", () => {
    it("accepts matching strong passwords", () => {
        const { error } = registerSchema.validate({
            username: "test-user",
            email: "test@example.com",
            password: "StrongPass1!",
            repeatPassword: "StrongPass1!",
        });

        expect(error).toBeUndefined();
    });

    it("rejects weak or non-matching passwords", () => {
        const weakPassword = registerSchema.validate({
            username: "test-user",
            email: "test@example.com",
            password: "weak",
            repeatPassword: "weak",
        });
        const nonMatchingPassword = registerSchema.validate({
            username: "test-user",
            email: "test@example.com",
            password: "StrongPass1!",
            repeatPassword: "DifferentPass1!",
        });

        expect(weakPassword.error).toBeDefined();
        expect(nonMatchingPassword.error).toBeDefined();
    });

    it("requires the registration identity and repeated password", () => {
        expect(registerSchema.validate({
            email: "test@example.com",
            password: "StrongPass1!",
            repeatPassword: "StrongPass1!",
        }).error).toBeDefined();

        expect(registerSchema.validate({
            username: "test-user",
            email: "test@example.com",
            password: "StrongPass1!",
        }).error).toBeDefined();
    });
});

describe("signInSchema", () => {
    it("accepts either username or email with a password", () => {
        for (const identifier of [
            { username: "test-user" },
            { email: "test@example.com" },
        ]) {
            expect(signInSchema.validate({
                ...identifier,
                password: "password",
            }).error).toBeUndefined();
        }
    });

    it("requires an identifier", () => {
        expect(signInSchema.validate({ password: "password" }).error).toBeDefined();
    });

    it("rejects both identifiers being provided together", () => {
        expect(signInSchema.validate({
            username: "test-user",
            email: "test@example.com",
            password: "password",
        }).error).toBeDefined();
    });

    it("requires a password", () => {
        expect(signInSchema.validate({ username: "test-user" }).error).toBeDefined();
    });
});

describe("updatePasswordSchema", () => {
    it("accepts matching strong passwords and rejects mismatches", () => {
        const valid = {
            password: "StrongPass1!",
            repeatPassword: "StrongPass1!",
        };
        expect(updatePasswordSchema.validate(valid).error).toBeUndefined();
        expect(updatePasswordSchema.validate({
            ...valid,
            repeatPassword: "DifferentPass1!",
        }).error).toBeDefined();
    });
});
