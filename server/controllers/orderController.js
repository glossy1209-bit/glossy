import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { randomBytes } from "node:crypto";
export async function createOrder(req, res) {
  const { customer, items, paymentMethod = "COD" } = req.body;
  const customerAccount = req.customer?.id || null;
  if (
    !Array.isArray(items) ||
    items.some(
      (x) =>
        !x || typeof x.product !== "string" || !Number.isInteger(x.quantity),
    ) ||
    new Set(items.map((x) => x.product)).size !== items.length
  )
    return res.status(400).json({ message: "Invalid bag items." });
  if (
    paymentMethod !== "COD" ||
    !customer ||
    typeof customer.phone !== "string" ||
    !Array.isArray(items) ||
    items.length > 50 ||
    Object.values(customer).some((x) => typeof x !== "string" || x.length > 750)
  )
    return res.status(400).json({ message: "Check your order details." });
  if (!customer || !Array.isArray(items) || !items.length)
    return res
      .status(400)
      .json({ message: "Customer details and at least one item are required" });
  if (!/^[0-9]{10}$/.test(customer.phone || ""))
    return res
      .status(400)
      .json({ message: "Enter a valid 10 digit phone number" });
  const session = await mongoose.startSession();
  try {
    let created;
    await session.withTransaction(async () => {
      const normalized = [];
      let subtotal = 0;
      for (const line of items) {
        if (!mongoose.isValidObjectId(line.product))
          throw new Error("Invalid product");
        const p = await Product.findOne({
          _id: line.product,
          active: true,
        }).session(session);
        if (!p) throw new Error("A product is no longer available");
        const qty = Number(line.quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 20)
          throw new Error("Invalid quantity");
        if (p.stock < qty)
          throw new Error(`${p.name} does not have enough stock`);
        p.stock -= qty;
        await p.save({ session });
        subtotal += p.price * qty;
        normalized.push({
          product: p._id,
          name: p.name,
          image: p.image,
          price: p.price,
          quantity: qty,
        });
      }
      const orderNumber = `TGC-${randomBytes(8).toString("hex").toUpperCase()}`;
      [created] = await Order.create(
        [
          {
            orderNumber,
            customer,
            customerAccount,
            items: normalized,
            subtotal,
            shipping: 0,
            total: subtotal,
            paymentMethod,
          },
        ],
        { session },
      );
    });
    res
      .status(201)
      .json({ orderNumber: created.orderNumber, message: "Order placed" });
  } catch (e) {
    res
      .status(400)
      .json({
        message: "Could not place order. Check stock and delivery details.",
      });
  } finally {
    await session.endSession();
  }
}
export async function listOrders(req, res) {
  res.json(await Order.find().sort({ createdAt: -1 }).lean());
}

const fields = "orderNumber status paymentStatus createdAt -_id";
export async function track(req, res, next) {
  try {
    const { orderNumber, phone } = req.body;
    if (
      typeof orderNumber !== "string" ||
      !/^TGC-(?:\d{8}|[A-F0-9]{16})$/.test(orderNumber) ||
      typeof phone !== "string" ||
      !/^\d{10}$/.test(phone)
    )
      return res.status(400).json({
        message: "Check your order number and 10-digit phone number.",
      });
    const order = await Order.findOne({ orderNumber, "customer.phone": phone })
      .select(fields)
      .lean();
    if (!order)
      return res
        .status(404)
        .json({ message: "No matching order. Check both details." });
    res.set("Cache-Control", "no-store").json(order);
  } catch (e) {
    next(e);
  }
}
export async function mine(req, res, next) {
  try {
    res.set("Cache-Control", "no-store").json(
      await Order.find({ customerAccount: req.customer.id })
        .select(fields + " items.name items.quantity total")
        .sort({ createdAt: -1 })
        .lean(),
    );
  } catch (e) {
    next(e);
  }
}
export function actions(order) {
  const paid = order.paymentStatus === "Paid";
  switch (order.status) {
    case "Pending":
      return ["Accepted", "Rejected"];
    case "Accepted":
      return ["Processing", "Cancelled"];
    case "Processing":
      return ["Shipped", "Cancelled"];
    case "Shipped":
      return paid ? ["Delivered"] : ["Paid", "Cancelled"];
    case "Delivered":
      return order.paymentStatus === "Pending" ? ["Paid"] : [];
    default:
      return [];
  }
}
export async function updateOrderStatus(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id))
    return res.sendStatus(400);
  try {
    const result = await mongoose.connection.transaction(async (session) => {
      const order = await Order.findById(req.params.id).session(session);
      if (!order) return null;
      const action = req.body.status;
      if (!actions(order).includes(action)) return false;
      if (action === "Paid") order.paymentStatus = "Paid";
      else order.status = action;
      await order.save({ session });
      if (["Rejected", "Cancelled"].includes(action)) {
        for (const item of order.items)
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session },
          );
      }
      return order;
    });
    if (result === null)
      return res.status(404).json({ message: "Order not found" });
    if (!result)
      return res.status(409).json({
        message:
          "This action is unavailable. Refresh orders to see the latest status.",
      });
    res.json(result);
  } catch (e) {
    next(e);
  }
}
