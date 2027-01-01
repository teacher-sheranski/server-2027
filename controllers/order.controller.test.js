import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../models/order.model.js", () => ({
    default: vi.fn(),
}));
vi.mock("../models/product.model.js", () => ({
    default: vi.fn(),
}));

import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import {
    addOrder,
    getAllOrders,
    getOrderById,
} from "./order.controller.js";

describe("addOrder", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("creates an order using product details from the catalog", async () => {
        const product = {
            id: "507f1f77bcf86cd799439011",
            _id: "507f1f77bcf86cd799439011",
            name: "Chair",
            price: 25,
        };
        const order = {};
        const save = vi.fn().mockResolvedValue(undefined);
        Product.find = vi.fn().mockResolvedValue([product]);
        Order.mockImplementation(function (data) {
            Object.assign(this, data, order, { save });
        });

        const req = {
            body: {
                address: { city: "Tel Aviv" },
                products: [{ _id: product.id, amount: 2 }],
            },
            userData: { _id: "user-1" },
        };
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await addOrder(req, res);

        expect(Order).toHaveBeenCalledWith(expect.objectContaining({
            userId: "user-1",
            address: req.body.address,
            products: [{
                _id: product._id,
                name: product.name,
                price: product.price,
                amount: 2,
            }],
        }));
        expect(save).toHaveBeenCalledOnce();
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            userId: "user-1",
            products: [{
                _id: product._id,
                name: product.name,
                price: product.price,
                amount: 2,
            }],
        }));
    });

    it("rejects an order when a requested product is missing", async () => {
        Product.find = vi.fn().mockResolvedValue([]);

        const req = {
            body: {
                address: { city: "Tel Aviv" },
                products: [{ _id: "507f1f77bcf86cd799439011", amount: 1 }],
            },
            userData: { _id: "user-1" },
        };

        await expect(addOrder(req, {})).rejects.toMatchObject({
            status: 404,
            type: "not-found",
        });
        expect(Order).not.toHaveBeenCalled();
    });
});

describe("getAllOrders", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns the user's page and counts only that user's orders", async () => {
        const user = { _id: "user-1", role: "user" };
        const orders = [{ _id: "order-1" }];
        const pageQuery = {
            skip: vi.fn().mockReturnThis(),
            limit: vi.fn().mockResolvedValue(orders),
        };
        Order.find = vi.fn().mockReturnValue(pageQuery);
        Order.countDocuments = vi.fn().mockResolvedValue(3);
        const res = { json: vi.fn() };

        await getAllOrders({
            query: { page: "2", limit: "2" },
            userData: user,
        }, res);

        expect(Order.find).toHaveBeenCalledWith({ userId: "user-1" });
        expect(pageQuery.skip).toHaveBeenCalledWith(2);
        expect(pageQuery.limit).toHaveBeenCalledWith(2);
        expect(Order.countDocuments).toHaveBeenCalledWith({ userId: "user-1" });
        expect(res.json).toHaveBeenCalledWith({ data: orders, total: 3 });
    });

    it("returns all orders for an admin", async () => {
        const pageQuery = {
            skip: vi.fn().mockReturnThis(),
            limit: vi.fn().mockResolvedValue([]),
        };
        Order.find = vi.fn().mockReturnValue(pageQuery);
        Order.countDocuments = vi.fn().mockResolvedValue(0);
        const res = { json: vi.fn() };

        await getAllOrders({
            query: {},
            userData: { _id: "admin-1", role: "admin" },
        }, res);

        expect(Order.find).toHaveBeenCalledWith({});
        expect(res.json).toHaveBeenCalledWith({ data: [], total: 0 });
    });

    it("rejects invalid pagination", async () => {
        await expect(getAllOrders({
            query: { page: "0", limit: "2" },
            userData: { _id: "user-1", role: "user" },
        }, {})).rejects.toMatchObject({ status: 400, type: "validation-error" });

        expect(Order.find).not.toHaveBeenCalled();
    });
});

describe("getOrderById", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns an existing order with populated product categories", async () => {
        const order = {
            _id: "507f1f77bcf86cd799439011",
            userId: "user-1",
        };
        const populate = vi.fn().mockResolvedValue(order);
        Order.findById = vi.fn().mockReturnValue({ populate });
        const res = { json: vi.fn() };

        await getOrderById({
            params: { id: order._id },
            userData: { _id: "user-1", role: "user" },
        }, res);

        expect(populate).toHaveBeenCalledWith("products._id", "categories");
        expect(res.json).toHaveBeenCalledWith(order);
    });

    it("rejects an invalid order ID without querying", async () => {
        Order.findById = vi.fn();

        await expect(getOrderById({ params: { id: "invalid-id" } }, {}))
            .rejects.toMatchObject({ status: 404, type: "not-found" });

        expect(Order.findById).not.toHaveBeenCalled();
    });

    it("rejects an order that does not exist", async () => {
        const populate = vi.fn().mockResolvedValue(null);
        Order.findById = vi.fn().mockReturnValue({ populate });

        await expect(getOrderById({
            params: { id: "507f1f77bcf86cd799439011" },
        }, {})).rejects.toMatchObject({ status: 404, type: "not-found" });
    });

    it("rejects when a user tries to access another user's order", async () => {
        const order = {
            _id: "507f1f77bcf86cd799439011",
            userId: "other-user",
        };
        const populate = vi.fn().mockResolvedValue(order);
        Order.findById = vi.fn().mockReturnValue({ populate });

        await expect(getOrderById({
            params: { id: order._id },
            userData: { _id: "user-1", role: "user" },
        }, {})).rejects.toMatchObject({ status: 403, type: "auth" });
    });

    it("allows an admin to access another user's order", async () => {
        const order = {
            _id: "507f1f77bcf86cd799439011",
            userId: "other-user",
        };
        const populate = vi.fn().mockResolvedValue(order);
        Order.findById = vi.fn().mockReturnValue({ populate });
        const res = { json: vi.fn() };

        await getOrderById({
            params: { id: order._id },
            userData: { _id: "admin-1", role: "admin" },
        }, res);

        expect(res.json).toHaveBeenCalledWith(order);
    });
});
