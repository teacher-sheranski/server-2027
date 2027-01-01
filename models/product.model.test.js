import { describe, expect, it } from "vitest";
import Product from "./product.model.js";

describe("Product model schema", () => {
    it("defines product fields with their Mongoose types", () => {
        expect(Product.schema.path("name").instance).toBe("String");
        expect(Product.schema.path("price").instance).toBe("Number");
        expect(Product.schema.path("amount").instance).toBe("Number");
        expect(Product.schema.path("categories").instance).toBe("Array");
        expect(Product.schema.path("img").instance).toBe("String");
    });
});
