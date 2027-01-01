import { describe, expect, it } from "vitest";
import Order from "./order.model.js";

describe("Order model schema", () => {
    it("defines an ObjectId user reference and a required address city", () => {
        expect(Order.schema.path("userId").instance).toBe("ObjectId");
        expect(Order.schema.path("userId").options.ref).toBe("users");
        expect(Order.schema.path("address.city").instance).toBe("String");
        expect(Order.schema.path("address.city").isRequired).toBe(true);
    });

    it("stores order products as an embedded-document array", () => {
        expect(Order.schema.path("products").instance).toBe("Array");
    });
});
