export const screenSizes = {
  sm_custom: 600,
  sm: 640,
  md: 768,
  md_custom: 900,
  lg: 1024,
  xl: 1280,
  custom_xl: 1440,
  "2xl": 1536,
  "3xl": 1706,
  "4xl": 1920,
  "6xl": 2400,
};

export const BookingVia = {
  instagram: { value: "instagram", label: "booking.instagram" },
  facebook: { value: "facebook", label: "booking.facebook" },
  direct: { value: "direct", label: "booking.direct" },
  other: { value: "other", label: "booking.other" },
};

export const BookingSections = {
  hair_transplant: { value: "hair_transplant", label: "home.implant" },
  injection: { value: "injection", label: "sidebar.injections" },
  hair_care: { value: "hair_care", label: "sidebar.hair-care" },
};

export const BookingStatus = {
  wait: { value: "wait", label: "booking.wait" },
  approve: { value: "approve", label: "booking.approve" },
  cancel: { value: "cancel", label: "booking.cancel" },
  done: { value: "done", label: "booking.done" },
  delayed: { value: "delayed", label: "booking.delayed" },
};
export const ComplaintsStatus = {
  waiting: { value: "waiting ", label: "booking.wait" },
  done: { value: "done", label: "booking.served" },
  canceled: { value: "canceled", label: "booking.cancel" },
};
export const maintenanceStatus = {
  waiting: { value: "waiting", label: "booking.wait" },
  done: { value: "done", label: "booking.served" },
  in_progress: { value: "in_progress", label: "booking.progress" },
};

export const PERMISSION_GROUP = {
  User: "user",
  Employee: "employee",
  Branch: "branch",
  Department: "department",
  JobTitle: "job_title",
  Salary: "salary",
  Reward: "reward",
  Punishment: "punishment",
  Auth: "auth",
  Patient: "patient",
  Service: "service",
  Booking: "booking",
  Injection: "injection",
  HairTransplant: "hair_transplant",
  HairCare: "hair_care",
  Delayed: "delayed",
  Complaint: "complaint",
  Warehouse: "warehouse",
  Unit: "unit",
  Material: "material",
  Role: "role",
  Maintenance: "maintenance",
  Holiday: "holiday",
  Setting: "setting",
  Bill: "bill",
  Bond: "bond",
  Cashier: "cashier",
  Dashboard: "dashboard",
};

export const PERMISSION_ACTION = {
  index: "index",
  create: "create",
  update: "update",
  delete: "delete",
  change_status: "change_status",
};
