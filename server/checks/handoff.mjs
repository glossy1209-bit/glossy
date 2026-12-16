// Only runs on loopback with an isolated temporary replica set and synthetic data.
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { once } from "node:events";
const secret = () => randomBytes(24).toString("hex");
Object.assign(process.env, {
  JWT_SECRET: secret(),
  ADMIN_EMAIL: "owner@example.test",
  ADMIN_PASSWORD: secret(),
  CLIENT_URL: "https://shop.example.test",
  TRUST_PROXY_HOPS: "0",
  MAIL_FROM: "test@example.test",
  RESEND_API_KEY: "test",
});
const db = await MongoMemoryReplSet.create({
  binary: { version: "7.0.24" },
  replSet: { count: 1, args: ["--nounixsocket"] },
});
let server;
try {
  await mongoose.connect(db.getUri("test"));
  const { default: app } = await import("../app.js");
  const { default: ensure } = await import("../scripts/ensureAdmin.js");
  const { default: Product } = await import("../models/Product.js");
  const { default: Customer } = await import("../models/Customer.js");
  const { default: Admin } = await import("../models/Admin.js");
  await ensure();
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port + "/api";
  const real = globalThis.fetch;
  let mail;
  globalThis.fetch = (target, opts) => {
    if (target === "https://api.resend.com/emails") {
      mail = JSON.parse(opts.body).text;
      return Promise.resolve({ ok: true });
    }
    assert(target.startsWith(url + "/"));
    return real(target, opts);
  };
  const times = [];
  async function call(
    path,
    body,
    token,
    expected = 200,
    method = body ? "POST" : "GET",
    measure = false,
  ) {
    const start = performance.now();
    const response = await fetch(url + path, {
      method,
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: "Bearer " + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    if (measure) times.push(performance.now() - start);
    assert.equal(
      response.status,
      expected,
      path + " returned " + response.status + " expected " + expected,
    );
    return text.startsWith("{") || text.startsWith("[")
      ? JSON.parse(text)
      : text;
  }
  const user = { name: "Test", email: "user@example.test", password: secret() };
  const cust = (await call("/customers/auth/register", user, null, 201)).token;
  await call("/orders/admin", null, null, 401);
  await call("/orders/admin", null, cust, 403);
  await call("/products/admin/all", null, cust, 403);
  await call("/uploads/product-image", {}, cust, 403);
  await call("/products", {}, cust, 403);
  await call("/orders/123/status", { status: "Accepted" }, cust, 403, "PATCH");
  const admin = {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  };
  const login = async (base, data) => (await call(base + "/login", data)).token;
  let manager = await login("/auth", admin);
  const prod = await call(
    "/products",
    {
      name: "Bow",
      price: 150,
      stock: 25,
      image: "/products/pearl-bow-keychain.webp",
      category: "Beads keychains",
    },
    manager,
    201,
  );
  const hash = await bcrypt.hash(secret(), 12);
  const people = await Customer.insertMany(
    Array.from({ length: 50 }, (_, i) => ({
      name: "Tester",
      email: "person" + i + "@example.test",
      password: hash,
    })),
  );
  const tokens = people.map((u) =>
    jwt.sign(
      { id: String(u._id), role: "customer", v: 0 },
      process.env.JWT_SECRET,
      { issuer: "glossy", expiresIn: "10m" },
    ),
  );
  const orders = [];
  const started = performance.now();
  await Promise.all(
    tokens.map(async (token, i) => {
      const req = (path, body, code = 200) =>
        call(path, body, token, code, undefined, true);
      assert.equal((await req("/products")).length, 1);
      assert.equal(
        (await req("/customers/auth/me")).customer.email,
        people[i].email,
      );
      if (i < 10) {
        const customer = {
          name: "Test",
          email: people[i].email,
          phone: "900000000" + i,
          address: "Test",
          city: "Test",
          state: "Test",
          pincode: "123456",
        };
        const { orderNumber } = await req(
          "/orders",
          { customer, items: [{ product: prod._id, quantity: 1 }] },
          201,
        );
        orders.push(orderNumber);
        assert.equal(
          (await req("/orders/track", { orderNumber, phone: customer.phone }))
            .status,
          "Pending",
        );
      }
      const mine = await req("/orders/mine");
      assert.equal(mine.length, i < 10 ? 1 : 0);
    }),
  );
  const duration = performance.now() - started;
  times.sort((a, b) => a - b);
  assert.equal(new Set(orders).size, 10);
  assert.equal((await Product.findById(prod._id)).stock, 15);
  console.log(
    "RESULT",
    times.length,
    "requests",
    Math.round(duration),
    "ms total",
    Math.round(times[84]),
    "ms median",
    Math.round(times[161]),
    "ms p95",
  );
  const list = await call("/orders/admin", null, manager);
  const patch = (status, expected = 200) =>
    call(
      "/orders/" + list[0]._id + "/status",
      { status },
      manager,
      expected,
      "PATCH",
    );
  await patch("Rejected");
  await patch("Rejected", 409);
  assert.equal((await Product.findById(prod._id)).stock, 16);
  for (const [base, data, model] of [
    ["/auth", admin, Admin],
    ["/customers/auth", user, Customer],
  ]) {
    const old = await login(base, data),
      path = model === Admin ? "/orders/admin" : "/customers/auth/me";
    const password = secret();
    await call(
      base + "/change",
      { current: data.password, password },
      old,
      204,
    );
    await ensure();
    await call(path, null, old, 401);
    const changed = await login(base, { email: data.email, password });
    const forgot = async () => {
      mail = null;
      await call(base + "/forgot", { email: data.email }, null, 202);
      for (let i = 0; !mail && i < 100; i++)
        await new Promise((r) => setTimeout(r, 10));
      assert(mail);
      return mail.split("#")[1];
    };
    const expired = await forgot();
    await model.updateOne(
      { email: data.email },
      { $set: { resetUntil: new Date(0) } },
    );
    await call(
      base + "/reset",
      { token: expired, password: secret() },
      null,
      400,
    );
    const reset = { token: await forgot(), password: secret() };
    await call(base + "/reset", reset, null, 204);
    await call(base + "/reset", reset, null, 400);
    await call(path, null, changed, 401);
    const fresh = await login(base, {
      email: data.email,
      password: reset.password,
    });
    await call(base + "/logout", {}, fresh, 204);
    await call(path, null, fresh, 401);
  }
  for (let i = 0; i < 7; i++)
    await call(
      "/auth/login",
      { email: "rate-check@example.test" },
      null,
      i === 6 ? 429 : 401,
    );
  console.log(
    "RESULT role checks, reset expiry, single-use, session revocation, owner persistence, rate-limit boundary and stock tests passed",
  );
} finally {
  server?.close();
  await mongoose.disconnect();
  await db.stop();
}
