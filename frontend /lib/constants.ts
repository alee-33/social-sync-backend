// ===== src/utils/constants.js =====

// Collaborator roles
export const COLLABORATOR_ROLES = {
  PRIMARY_PLANNER: "primary_planner",
  PARTNER: "partner",
  PROFESSIONAL_PLANNER: "professional_planner",
  VIEWER: "viewer",
};
export type CollaboratorRole = typeof COLLABORATOR_ROLES[keyof typeof COLLABORATOR_ROLES];

// Category status
export const CATEGORY_STATUS = {
  NOT_STARTED: "not_started",
  IN_PROGRESS: "in_progress",
  DONE: "done",
};

export type CategoryStatus = typeof CATEGORY_STATUS[keyof typeof CATEGORY_STATUS];

export const INVITATION_STATUS = {
  PENDING: "pending",
  ACCEPTED: "accepted",
};

export type InvitationStatus = typeof INVITATION_STATUS[keyof typeof INVITATION_STATUS];

// Vendor status
export const VENDOR_STATUS = {
  RESEARCHING: "researching",
  CONTACTED: "contacted",
  AWAITING_REPLY: "awaiting_reply",
  NEGOTIATING: "negotiating",
  HIGH_POTENTIAL: "high_potential",
  BOOKED: "booked",
  REJECTED: "rejected",
};

// Task status
export const TASK_STATUS = {
  TO_DO: "to_do",
  IN_PROGRESS: "in_progress",
  DONE: "done",
  BLOCKED: "blocked",
};

export type taskStatus = typeof TASK_STATUS[keyof typeof TASK_STATUS];


// RSVP status
export const RSVP_STATUS = {
  PENDING: "pending",
  ATTENDING: "attending",
  DECLINED: "declined",
};

// Wedding onboarding status
export const WEDDING_ONBOARDING_STATUS = {
  PENDING_INVITATION: "pending_invitation",
  QUESTIONS_PENDING: "questions_pending",
  COMPLETE: "complete",
};

// Notification type
export const NOTIFICATION_TYPE = {
  EMAIL: "email",
  IN_APP: "in_app",
};

// Notification status
export const NOTIFICATION_STATUS = {
  PENDING: "pending",
  SENT: "sent",
  FAILED: "failed",
  READ: "read",
};

// Action log types
export const ACTION_LOG_TYPE = {
  CREATE_TASK: "CREATE_TASK",
  UPDATE_TASK_STATUS: "UPDATE_TASK_STATUS",
  CREATE_VENDOR: "CREATE_VENDOR",
  UPDATE_VENDOR_STATUS: "UPDATE_VENDOR_STATUS",
  ADD_NOTE: "ADD_NOTE",
  UPDATE_BUDGET: "UPDATE_BUDGET",
  FINALIZE_CATEGORY: "FINALIZE_CATEGORY",
  USER_LOGIN: "USER_LOGIN",
  SYSTEM_REMINDER_SENT: "SYSTEM_REMINDER_SENT",
};

// Subscription plans
export const SUBSCRIPTION_PLANS = {
  FREEMIUM: "freemium",
  PREMIUM_MONTHLY: "premium_monthly",
  PREMIUM_YEARLY: "premium_yearly",
};

// Subscription status
export const SUBSCRIPTION_STATUS = {
  TRIALING: "trialing",
  ACTIVE: "active",
  CANCELED: "canceled",
  PAST_DUE: "past_due",
  INCOMPLETE: "incomplete",
};

// Invoice status
export const INVOICE_STATUS = {
  PAID: "paid",
  FAILED: "failed",
  PENDING: "pending",
};

