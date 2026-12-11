import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { configureMongoDns } from "./utils/configureMongoDns.js";
import {
  Admin, HeroSlide, About, Category, Doctor, Service, Product, Settings
} from "./models/index.js";

dotenv.config();
configureMongoDns();

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Seeding Ujjwal Electropathy data...");

  // ---- Admin user (idempotent - safe to re-run) ----
  const hash = await bcrypt.hash("Admin@12345", 12);
  await Admin.findOneAndUpdate(
    { email: "admin@ujjwalelectropathy.com" },
    { name: "Ujjwal Admin", email: "admin@ujjwalelectropathy.com", password: hash, role: "admin" },
    { upsert: true, new: true }
  );
  console.log("✓ Admin user ready (admin@ujjwalelectropathy.com / Admin@12345)");

  // ---- Everything below is only inserted if the collection is currently
  // empty. This script is meant to be safe to re-run at any time (e.g. after
  // a server restart) without wiping out products/doctors/etc. that an admin
  // has since added through the Admin Panel. ----
  const [heroCount, aboutCount, categoryCount, doctorCount, serviceCount, productCount] = await Promise.all([
    HeroSlide.countDocuments(), About.countDocuments(), Category.countDocuments(),
    Doctor.countDocuments(), Service.countDocuments(), Product.countDocuments()
  ]);

  if (heroCount > 0) {
    console.log("• Hero slides already exist — skipping (not modified).");
  } else {
    await HeroSlide.insertMany([
      {
        badge: "CARE THAT PUTS YOU FIRST",
        title: "Professional Care.",
        highlight: "Compassionate Healing.",
        description: "Ujjwal Electropathy is a modern healthcare destination for patient-centered care, clinical consultation and wellness support.",
        image: "/uploads/placeholder-hero-1.jpg",
        primaryButtonText: "Book Appointment",
        primaryButtonLink: "/appointment",
        secondaryButtonText: "Emergency Call",
        secondaryButtonLink: "tel:",
        order: 1,
        active: true
      },
      {
        badge: "NATURAL • SAFE • EFFECTIVE",
        title: "Healing Naturally,",
        highlight: "Living Better.",
        description: "Electropathy-informed consultation to support balance, comfort and everyday wellbeing.",
        image: "/uploads/placeholder-hero-2.jpg",
        primaryButtonText: "Book Appointment",
        primaryButtonLink: "/appointment",
        secondaryButtonText: "Emergency Call",
        secondaryButtonLink: "tel:",
        order: 2,
        active: true
      },
      {
        badge: "TRUSTED BY PATIENTS",
        title: "Nature's Healing Power,",
        highlight: "For a Better Tomorrow.",
        description: "A holistic approach to health that helps support balance and day-to-day wellbeing.",
        image: "/uploads/placeholder-hero-3.jpg",
        primaryButtonText: "Book Appointment",
        primaryButtonLink: "/appointment",
        secondaryButtonText: "Emergency Call",
        secondaryButtonLink: "tel:",
        order: 3,
        active: true
      },
      {
        badge: "WELCOME TO UJJWAL ELECTROPATHY",
        title: "Care That Puts",
        highlight: "You First.",
        description: "Professional, patient-focused healthcare experience with accessible consultation and wellness services.",
        image: "/uploads/placeholder-hero-4.jpg",
        primaryButtonText: "Book Appointment",
        primaryButtonLink: "/appointment",
        secondaryButtonText: "Emergency Call",
        secondaryButtonLink: "tel:",
        order: 4,
        active: true
      }
    ]);
    console.log("✓ 4 hero slides seeded");
  }

  if (aboutCount > 0) {
    console.log("• About Us already exists — skipping (not modified).");
  } else {
    await About.create({
      smallHeading: "About Us",
      mainHeading: "Ujjwal Electropathy",
      description: "We are committed to providing safe, informative and holistic electropathy-informed care for your wellness journey.",
      mission: "To provide accessible, patient-first wellness consultation.",
      vision: "A community that feels informed and supported in its wellness choices.",
      experience: "10+ Years",
      patientsCount: "5000+",
      servicesCount: "20+",
      supportText: "24/7 phone assistance",
      ctaText: "More About Us",
      ctaLink: "/about",
      active: true
    });
    console.log("✓ About Us seeded");
  }

  if (categoryCount > 0) {
    console.log("• Product categories already exist — skipping (not modified).");
  } else {
    await Category.insertMany([
      { name: "Electropathy Products", description: "Products related to electropathy wellness support.", order: 1 },
      { name: "Herbal Wellness", description: "Herbal and natural wellness products.", order: 2 },
      { name: "Natural Care", description: "Everyday natural care products.", order: 3 },
      { name: "Wellness Products", description: "General wellness products.", order: 4 },
      { name: "Personal Care", description: "Personal care essentials.", order: 5 }
    ]);
    console.log("✓ 5 product categories seeded");
  }

  if (serviceCount > 0) {
    console.log("• Clinical services already exist — skipping (not modified).");
  } else {
    await Service.insertMany([
      { name: "Skin & Allergy Care", shortDescription: "Supportive wellness care for common skin concerns and allergy-related symptoms.", order: 1 },
      { name: "Digestive Wellness", shortDescription: "Wellness support for digestive discomfort, acidity, bloating and related concerns.", order: 2 },
      { name: "Headache & Migraine Support", shortDescription: "Supportive care for headache and migraine-related symptoms.", order: 3 },
      { name: "Diabetes Wellness Support", shortDescription: "Lifestyle and wellness support for people managing diabetes alongside appropriate medical care.", order: 4 },
      { name: "Blood Pressure Wellness", shortDescription: "Wellness support focused on healthy lifestyle and blood-pressure management alongside medical guidance.", order: 5 },
      { name: "Pain & Joint Wellness", shortDescription: "Supportive wellness care for common joint and musculoskeletal discomfort, including knee, shoulder, neck and back discomfort.", order: 6 },
      { name: "Fatigue & General Weakness", shortDescription: "Supportive wellness care for people experiencing tiredness, low energy and general weakness, with appropriate assessment of possible underlying causes.", order: 7 },
      { name: "General Wellness", shortDescription: "Personalized wellness support focused on overall health, lifestyle and well-being.", order: 8 }
    ]);
    console.log("✓ 8 clinical services seeded (informational wording, no medical claims)");
  }

  if (doctorCount > 0) {
    console.log("• Doctors already exist — skipping (not modified).");
  } else {
    await Doctor.insertMany([
      { name: "Dr. Salil Goel", specialization: "Electropathy Specialist", experience: "10+ Years Experience", shortBio: "Sample record — edit from Admin Panel.", order: 1 },
      { name: "Dr. Meera Sharma", specialization: "Wellness Consultant", experience: "8+ Years Experience", shortBio: "Sample record — edit from Admin Panel.", order: 2 },
      { name: "Dr. Rohan Gupta", specialization: "Lifestyle Consultant", experience: "7+ Years Experience", shortBio: "Sample record — edit from Admin Panel.", order: 3 },
      { name: "Dr. Priya Singh", specialization: "Holistic Care Expert", experience: "9+ Years Experience", shortBio: "Sample record — edit from Admin Panel.", order: 4 }
    ]);
    console.log("✓ 4 sample doctors seeded (placeholders — edit from Admin Panel)");
  }

  const legacySampleDoctor = await Doctor.updateOne(
    { name: "Dr. Anuj Verma", shortBio: "Sample record — edit from Admin Panel." },
    { $set: { name: "Dr. Salil Goel" } }
  );
  if (legacySampleDoctor.modifiedCount) {
    console.log("✓ Updated legacy sample doctor to Dr. Salil Goel");
  }

  if (productCount > 0) {
    console.log("• Products already exist — skipping (not modified).");
  } else {
    // Categories may already have existed (skipped above) or been just
    // created — either way, fetch the current list so we can link real ids.
    const cats = await Category.find().sort({ order: 1 });
    const byName = (name) => cats.find((c) => c.name === name);
    await Product.insertMany([
      { name: "Electropathy Tablets", category: "Electropathy Products", categoryRef: byName("Electropathy Products")?._id, price: 299, stock: 50, description: "Informational placeholder — replace with verified product description.", active: true },
      { name: "Electropathy Drops", category: "Electropathy Products", categoryRef: byName("Electropathy Products")?._id, price: 199, stock: 40, description: "Informational placeholder — replace with verified product description.", active: true },
      { name: "Herbal Wellness Syrup", category: "Herbal Wellness", categoryRef: byName("Herbal Wellness")?._id, price: 249, stock: 30, description: "Informational placeholder — replace with verified product description.", active: true }
    ]);
    console.log("✓ 3 sample products seeded");
  }

  // Settings uses upsert-merge (never overwrites fields the admin already
  // changed via the Settings page) so it's always safe to re-run.
  await Settings.findOneAndUpdate(
    {},
    {
      $setOnInsert: {
        siteName: "Ujjwal Electropathy",
        tagline: "Care That Puts You First.",
        contact: {
          phone: "+91 98765 43210",
          emergencyPhone: "+91 87654 32109",
          whatsapp: "+91 98765 43210",
          email: "info@ujjwalelectropathy.com",
          address: "SA-9, Shastri Nagar, near Hapur Chungi, Red Light, Shastri Nagar, Ghaziabad, Uttar Pradesh 201001"
        },
        mapsUrl: "https://www.google.com/maps/place/Ujjwal+Electro+homeo+Center/@28.6740694,77.4573277,671m/data=!3m2!1e3!4b1!4m6!3m5!1s0x390cf1797e756237:0xd801bae51a5f8d75!8m2!3d28.6740694!4d77.4573277!16s%2Fg%2F11wc6_jl6p?entry=ttu&g_ep=EgoyMDI2MDgxMi4wIKXMDSoASAFQAw%3D%3D",
        social: { facebook: "", instagram: "", youtube: "", x: "" },
        timings: {
          opdMorning: "9:00 AM - 1:00 PM",
          opdEvening: "6:00 PM - 8:00 PM",
          days: "Mon - Sat",
          appointmentHours: "9:00 AM - 8:00 PM",
          emergency: "24/7 phone assistance"
        },
        footerText: "Ujjwal Electropathy — Care That Puts You First.",
        maintenanceMode: false
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log("✓ Settings ready (existing settings, if any, were left untouched)");

  console.log("\nSeed complete.");
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
