import { describe, expect, it } from "vitest";
import { orderSchema } from "./order.validation.js";

describe("orderSchema", () => {
    it("accepts an order with an address and valid product", () => {
        const { error } = orderSchema.validate({
            address: {
                city: "Tel Aviv",
            },
            products: [
                {
                    _id: "507f1f77bcf86cd799439011",
                    amount: 2,
                },
            ],
        });

        expect(error).toBeUndefined();
    });

    it("rejects orders with missing address fields or invalid products", () => {
        expect(orderSchema.validate({
            address: {},
            products: [
                {
                    _id: "invalid-id",
                    amount: 0,
                },
            ],
        }).error).toBeDefined();
    });

    it("requires at least one product", () => {
        expect(orderSchema.validate({
            address: { city: "Tel Aviv" },
            products: [],
        }).error).toBeDefined();
    });

    it("rejects non-positive or fractional quantities", () => {
        const order = {
            address: { city: "Tel Aviv" },
            products: [{
                _id: "507f1f77bcf86cd799439011",
                amount: 1,
            }],
        };

        expect(orderSchema.validate({
            ...order,
            products: [{ ...order.products[0], amount: 0 }],
        }).error).toBeDefined();
        expect(orderSchema.validate({
            ...order,
            products: [{ ...order.products[0], amount: 1.5 }],
        }).error).toBeDefined();
    });

    it("accepts an optional date and address fields", () => {
        const { error } = orderSchema.validate({
            address: { city: "Tel Aviv", street: "Example", num: 10 },
            products: [{
                _id: "507f1f77bcf86cd799439011",
                amount: 1,
            }],
        });

        expect(error).toBeUndefined();
    });
});
