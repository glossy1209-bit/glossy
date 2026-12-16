import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import {
  actions,
  updateOrderStatus,
  track,
} from "../controllers/orderController.js";

test("COD sequence, invalid jumps and stock restoration", async (t) => {
  let restored = 0;
  let order;
  t.mock.method(mongoose.connection, "transaction", (fn) => fn({}));
  t.mock.method(Order, "findById", () => ({ session: async () => order }));
  t.mock.method(Product, "updateOne", async (_, change) => {
    restored += change.$inc.stock;
  });
  const run = async (status) => {
    const res = {
      code: 200,
      status(n) {
        this.code = n;
        return this;
      },
      json() {},
    };
    await updateOrderStatus(
      { params: { id: "1".repeat(24) }, body: { status } },
      res,
      (e) => {
        throw e;
      },
    );
    return res.code;
  };
  const fresh = () => ({
    status: "Pending",
    paymentStatus: "Pending",
    items: [{ quantity: 2 }],
    save: async () => {},
  });
  order = fresh();
  assert.equal(await run("Delivered"), 409);
  for (const action of [
    "Accepted",
    "Processing",
    "Shipped",
    "Paid",
    "Delivered",
  ]) {
    assert.equal(await run(action), 200);
  }
  assert.equal(order.paymentStatus, "Paid");
  assert.deepEqual(actions(order), []);
  assert.equal(restored, 0);
  order = fresh();
  assert.equal(await run("Rejected"), 200);
  assert.equal(await run("Rejected"), 409);
  assert.equal(await run("Accepted"), 409);
  assert.equal(restored, 2);
  order = fresh();
  await run("Accepted");
  await run("Cancelled");
  assert.equal(restored, 4);
});
test("guest lookup checks both fields and limits response", async (t) => {
  t.mock.method(Order, "findOne", (filter) => {
    assert.deepEqual(filter, {
      orderNumber: "TGC-12345678",
      "customer.phone": "9876543210",
    });
    return {
      select(fields) {
        assert.ok(!fields.includes("customer"));
        return { lean: async () => null };
      },
    };
  });
  const res = {
    status(n) {
      this.code = n;
      return this;
    },
    json() {},
  };
  for (const phone of [{ $ne: null }, "9876543210"]) {
    await track({ body: { orderNumber: "TGC-12345678", phone } }, res, (e) => {
      throw e;
    });
    assert.equal(res.code, typeof phone === "string" ? 404 : 400);
  }
});
