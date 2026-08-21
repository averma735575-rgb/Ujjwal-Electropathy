import {
  HeroSlide, Service, Doctor, Product, Category, Appointment,
  ContactMessage, EmergencyRequest, Review, Order
} from "../models/index.js";
import { ok } from "../utils/response.js";

export async function stats(req, res) {
  const [
    heroSlides, activeServices, doctors, products, categories,
    pendingAppointments, confirmedAppointments, contactMessages,
    emergencyRequests, reviews, orders
  ] = await Promise.all([
    HeroSlide.countDocuments(),
    Service.countDocuments({ active: true }),
    Doctor.countDocuments(),
    Product.countDocuments(),
    Category.countDocuments(),
    Appointment.countDocuments({ status: "Pending" }),
    Appointment.countDocuments({ status: "Confirmed" }),
    ContactMessage.countDocuments(),
    EmergencyRequest.countDocuments(),
    Review.countDocuments(),
    Order.countDocuments()
  ]);

  const [recentAppointments, recentMessages, recentOrders, recentEmergency] = await Promise.all([
    Appointment.find().sort({ createdAt: -1 }).limit(5).populate("doctor", "name").populate("service", "name"),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5),
    Order.find().sort({ createdAt: -1 }).limit(5),
    EmergencyRequest.find().sort({ createdAt: -1 }).limit(5)
  ]);

  return ok(res, {
    counts: {
      heroSlides, activeServices, doctors, products, categories,
      pendingAppointments, confirmedAppointments, contactMessages,
      emergencyRequests, reviews, orders
    },
    recent: {
      appointments: recentAppointments,
      messages: recentMessages,
      orders: recentOrders,
      emergency: recentEmergency
    }
  });
}
