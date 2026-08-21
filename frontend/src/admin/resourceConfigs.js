// Central place describing each simple CRUD resource's admin form fields,
// list columns and API base path. Used by the generic ResourceCRUD page so
// Categories/Services/Doctors/Products/Reviews don't each need bespoke pages.

export const resourceConfigs = {
  categories: {
    title: "Product Categories",
    apiBase: "/categories",
    reorder: true,
    columns: [
      { key: "image", label: "Image", image: true },
      { key: "name", label: "Name" },
      { key: "slug", label: "Slug" },
      { key: "icon", label: "Icon" },
      { key: "productCount", label: "Products" },
      { key: "order", label: "Order" }
    ],
    fields: [
      { name: "name", label: "Category Name", required: true },
      { name: "description", label: "Description", textarea: true },
      { name: "image", label: "Image", type: "image" },
      { name: "icon", label: "Icon (emoji or class name)" },
      { name: "order", label: "Sort Order", type: "number" }
    ],
    emptyLabel: "category"
  },

  services: {
    title: "Clinical Services",
    apiBase: "/services",
    reorder: true,
    columns: [
      { key: "name", label: "Name" },
      { key: "shortDescription", label: "Short Description" },
      { key: "order", label: "Order" }
    ],
    fields: [
      { name: "name", label: "Service Name", required: true },
      { name: "shortDescription", label: "Short Description", textarea: true },
      { name: "fullDescription", label: "Full Description", textarea: true },
      { name: "image", label: "Service Image", type: "image" },
      { name: "icon", label: "Icon (emoji or class name)" },
      { name: "benefits", label: "Benefits (comma-separated)", type: "list" },
      { name: "order", label: "Display Order", type: "number" }
    ],
    emptyLabel: "service"
  },

  doctors: {
    title: "Doctors Team",
    apiBase: "/doctors",
    reorder: true,
    columns: [
      { key: "name", label: "Name" },
      { key: "specialization", label: "Specialization" },
      { key: "experience", label: "Experience" }
    ],
    fields: [
      { name: "name", label: "Doctor Name", required: true },
      { name: "image", label: "Profile Image", type: "image" },
      { name: "qualification", label: "Qualification" },
      { name: "specialization", label: "Specialization" },
      { name: "experience", label: "Experience" },
      { name: "shortBio", label: "Short Bio", textarea: true },
      { name: "biography", label: "Full Bio", textarea: true },
      { name: "consultationTiming", label: "Consultation Timing" },
      { name: "phone", label: "Phone" },
      { name: "email", label: "Email", type: "email" },
      { name: "order", label: "Display Order", type: "number" }
    ],
    emptyLabel: "doctor"
  },

  products: {
    title: "Products / Medicines",
    apiBase: "/products",
    reorder: false,
    columns: [
      { key: "image", label: "Image", image: true },
      { key: "name", label: "Name" },
      { key: "category", label: "Category" },
      { key: "price", label: "Price" },
      { key: "stock", label: "Stock" },
      { key: "featured", label: "Featured", bool: true }
    ],
    fields: [
      { name: "name", label: "Product Name", required: true },
      { name: "categoryRef", label: "Category", type: "categorySelect", required: true },
      { name: "price", label: "Price", type: "number" },
      { name: "salePrice", label: "Sale Price", type: "number" },
      { name: "sku", label: "SKU" },
      { name: "stock", label: "Stock", type: "number" },
      { name: "image", label: "Product Image", type: "image" },
      { name: "description", label: "Description", textarea: true },
      { name: "benefits", label: "Benefits (comma-separated)", type: "list" },
      { name: "tags", label: "Tags (comma-separated)", type: "list" },
      { name: "featured", label: "Featured Product", type: "checkbox" }
    ],
    emptyLabel: "product",
    disclaimer: "Use informational descriptions only. Do not make unsupported medical claims about any product."
  },

  reviews: {
    title: "Patient Reviews",
    apiBase: "/reviews",
    reorder: false,
    publicListPath: "/reviews", // reviews use a different public endpoint (approved only)
    adminListPath: "/reviews/admin",
    columns: [
      { key: "patientName", label: "Patient" },
      { key: "rating", label: "Rating" },
      { key: "approved", label: "Approved", bool: true },
      { key: "featured", label: "Featured", bool: true }
    ],
    fields: [
      { name: "patientName", label: "Patient Name", required: true },
      { name: "image", label: "Profile Image", type: "image" },
      { name: "rating", label: "Rating (1-5)", type: "number" },
      { name: "review", label: "Review", textarea: true, required: true },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "approved", label: "Approved (visible on site)", type: "checkbox" }
    ],
    emptyLabel: "review",
    disclaimer: "Only add reviews that genuinely came from patients. Do not fabricate reviews."
  }
};
