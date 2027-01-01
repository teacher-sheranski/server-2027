import { describe, expect, it } from "vitest";
import { productSchema } from "./product.validation.js";

describe("productSchema", () => {
    it("accepts a valid product and applies defaults", () => {
        const { error, value } = productSchema.validate({
            name: "CHAIR",
            price: 25,
        });

        expect(error).toBeUndefined();
        expect(value).toEqual({
            name: "chair",
            price: 25,
            amount: 0,
        });
    });

    it("requires a name", () => {
        expect(productSchema.validate({ price: 25 }).error).toBeDefined();
    });

    it("rejects a non-positive price", () => {
        expect(productSchema.validate({ name: "chair", price: 0 }).error).toBeDefined();
        expect(productSchema.validate({ name: "chair", price: -1 }).error).toBeDefined();
    });

    it("rejects non-positive or fractional amounts", () => {
        expect(productSchema.validate({ name: "chair", amount: 0 }).error).toBeDefined();
        expect(productSchema.validate({ name: "chair", amount: 1.5 }).error).toBeDefined();
    });
});
