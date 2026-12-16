import { Check, X } from "lucide-react";
import { useState } from "react";
const steps = [
  "Placed",
  "Accepted",
  "Processing",
  "Shipped",
  "Paid",
  "Delivered",
];
export default function Progress({ order, update }) {
  const [busy, setBusy] = useState(false);
  const { status, paymentStatus } = order;
  const stopped = ["Rejected", "Cancelled"].includes(status);
  const paid = paymentStatus === "Paid";
  const stage =
    status === "Pending"
      ? "Placed"
      : status === "Shipped" && paid
        ? "Paid"
        : status;
  const labels = stopped ? ["Placed", status] : steps;
  const actions = {
    Pending: [
      ["Accepted", "Accept order"],
      ["Rejected", "Reject order"],
    ],
    Accepted: [
      ["Processing", "Start processing"],
      ["Cancelled", "Cancel order"],
    ],
    Processing: [
      ["Shipped", "Mark shipped"],
      ["Cancelled", "Cancel order"],
    ],
    Shipped: paid
      ? [["Delivered", "Mark delivered"]]
      : [
          ["Paid", "Confirm payment"],
          ["Cancelled", "Cancel order"],
        ],
    Delivered: paymentStatus === "Pending" ? [["Paid", "Confirm payment"]] : [],
  };
  async function run(action, label) {
    if (
      ["Rejected", "Cancelled", "Paid"].includes(action) &&
      !window.confirm(
        action === "Paid"
          ? "Confirm cash received for " + order.orderNumber + "?"
          : label + " " + order.orderNumber + " and return items to stock?",
      )
    )
      return;
    setBusy(true);
    try {
      await update(order._id, action);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={"journey " + (stopped ? "halt" : "")}>
      <header>
        <strong>{status === "Pending" ? "Awaiting acceptance" : stage}</strong>
        <span>
          {stopped && !paid
            ? "Order closed"
            : "COD · " +
              (paymentStatus === "Pending" ? "Payment pending" : paymentStatus)}
        </span>
      </header>
      <ol aria-label="Order progress">
        {labels.map((name, i) => {
          const current = stage === name,
            done = i <= labels.indexOf(stage) && !(name === "Paid" && !paid);
          return (
            <li
              key={name}
              aria-current={current ? "step" : undefined}
              className={done ? "reached" : ""}
            >
              <i>
                {current && stopped ? (
                  <X size={15} />
                ) : done ? (
                  <Check size={15} />
                ) : (
                  i + 1
                )}
              </i>
              {name}
            </li>
          );
        })}
      </ol>
      {update && (
        <div className="order-actions">
          {actions[status]?.map(([action, label], i) => (
            <button
              key={action}
              disabled={busy}
              className={i ? "btn-secondary" : "btn-primary"}
              onClick={() => run(action, label)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
