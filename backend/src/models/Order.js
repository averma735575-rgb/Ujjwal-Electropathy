import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: String,
    quantity: { type: Number, default: 1 },
    price: { type: Number, default: 0 }
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    orderId: { type: String, unique: true },
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    email: String,
    address: String,
    items: { type: [OrderItemSchema], default: [] },
    total: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending"
    },
    notes: String
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);
