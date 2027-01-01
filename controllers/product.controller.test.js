import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../models/product.model.js", () => ({
    default: vi.fn(),
}));

import Product from "../models/product.model.js";
import {
    addProduct,
    deleteProduct,
    getAllProducts,
    getProductById,
    updateProduct,
} from "./product.controller.js";

describe("product controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("saves a new product and responds with status 201", async () => {
        const product = { name: "Chair" };
        const save = vi.fn().mockResolvedValue(undefined);
        Product.mockImplementation(function (data) {
            Object.assign(this, data, { save });
        });
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await addProduct({ body: { name: "Chair" } }, res);

        expect(Product).toHaveBeenCalledWith({ name: "Chair" });
        expect(save).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining(product));
    });

    it("returns a not-found error for an invalid product ID without querying", async () => {
        Product.findById = vi.fn();

        await expect(getProductById({ params: { id: "invalid-id" } }, {}))
            .rejects.toMatchObject({ status: 404, type: "not-found" });

        expect(Product.findById).not.toHaveBeenCalled();
    });

    it("returns a not-found error when the product does not exist", async () => {
        Product.findById = vi.fn().mockResolvedValue(null);

        await expect(getProductById(
            { params: { id: "507f1f77bcf86cd799439011" } },
            {},
        )).rejects.toMatchObject({ status: 404, type: "not-found" });
    });

    it("returns a page of products and the total count", async () => {
        const products = [{ name: "Chair" }];
        const pageQuery = {
            skip: vi.fn().mockReturnThis(),
            limit: vi.fn().mockResolvedValue(products),
        };
        const countDocuments = vi.fn().mockResolvedValue(12);
        Product.find = vi.fn()
            .mockReturnValueOnce(pageQuery)
            .mockReturnValueOnce({ countDocuments });
        const res = { json: vi.fn() };

        await getAllProducts({ query: { page: "2", limit: "5" } }, res);

        expect(pageQuery.skip).toHaveBeenCalledWith(5);
        expect(pageQuery.limit).toHaveBeenCalledWith("5");
        expect(countDocuments).toHaveBeenCalledOnce();
        expect(res.json).toHaveBeenCalledWith({ data: products, total: 12 });
    });

    it("updates and returns an existing product", async () => {
        const product = { name: "Desk" };
        Product.findByIdAndUpdate = vi.fn().mockResolvedValue(product);
        const res = { json: vi.fn() };

        await updateProduct({
            params: { id: "507f1f77bcf86cd799439011" },
            body: { name: "Desk" },
        }, res);

        expect(Product.findByIdAndUpdate).toHaveBeenCalledWith(
            "507f1f77bcf86cd799439011",
            { $set: { name: "Desk" } },
            { new: true },
        );
        expect(res.json).toHaveBeenCalledWith(product);
    });

    it("returns not found when an update target does not exist", async () => {
        Product.findByIdAndUpdate = vi.fn().mockResolvedValue(null);

        await expect(updateProduct({
            params: { id: "507f1f77bcf86cd799439011" },
            body: { name: "Desk" },
        }, {})).rejects.toMatchObject({ status: 404, type: "not-found" });
    });

    it("deletes an existing product with status 204", async () => {
        Product.findByIdAndDelete = vi.fn().mockResolvedValue({ _id: "product-1" });
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await deleteProduct({ params: { id: "507f1f77bcf86cd799439011" } }, res);

        expect(Product.findByIdAndDelete).toHaveBeenCalledWith("507f1f77bcf86cd799439011");
        expect(res.status).toHaveBeenCalledWith(204);
        expect(res.json).toHaveBeenCalledOnce();
    });

    it("returns not found when a delete target does not exist", async () => {
        Product.findByIdAndDelete = vi.fn().mockResolvedValue(null);

        await expect(deleteProduct({
            params: { id: "507f1f77bcf86cd799439011" },
        }, {})).rejects.toMatchObject({ status: 404, type: "not-found" });
    });
});
