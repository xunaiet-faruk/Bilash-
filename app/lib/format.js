const n0 = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const n2 = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const zone = "Asia/Dhaka";

export const taka = (v) => { const n = Number(v || 0); return (n < 0 ? "-" : "") + "৳" + (Number.isInteger(n) ? n0 : n2).format(Math.abs(n)); };
export const num = (v) => n0.format(Number(v || 0));
export const short = (v) => compact.format(Number(v || 0));
export const date = (v) => (v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: zone }) : "–");
export const dateTime = (v) => (v ? new Date(v).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: zone }) : "–");
export const human = (s) => { const t = String(s || "").toLowerCase().replaceAll("_", " "); return t.charAt(0).toUpperCase() + t.slice(1); };
export const options = (a) => Object.values(a || {}).join(" / ");
export const off = (p, old) => (old > p ? Math.round((1 - p / old) * 100) : 0);
export const initials = (s) => String(s || "?").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

// Datetime inputs work in the visitor's own time zone.
export const toInput = (v) => { if (!v) return ""; const d = new Date(v); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
export const fromInput = (v) => (v ? new Date(v).toISOString() : null);

export const STATUS = {
  PENDING_PAYMENT: ["Waiting for payment", "amber"], PROCESSING: ["Processing", "blue"], READY_TO_SHIP: ["Packed", "violet"], DISPATCHED: ["On the way", "cyan"],
  DELIVERED: ["Delivered", "green"], DELIVERY_FAILED: ["Delivery failed", "red"], RETURNED: ["Returned", "slate"], CANCELLED: ["Cancelled", "red"],
  PENDING: ["Pending", "amber"], PENDING_REVIEW: ["In review", "amber"], APPROVED: ["Approved", "green"], VERIFIED: ["Verified", "green"], ACTIVE: ["Active", "green"], INACTIVE: ["Hidden", "slate"],
  REJECTED: ["Rejected", "red"], SUSPENDED: ["Suspended", "red"], BLOCKED: ["Blocked", "red"], COMPLETED: ["Paid", "green"], HELD: ["On hold", "amber"], RELEASED: ["Released", "green"],
  CLAWBACKED: ["Reversed", "slate"], DISPUTED: ["Disputed", "red"], OPEN: ["Open", "amber"], ANSWERED: ["Answered", "blue"], CLOSED: ["Closed", "slate"], UNDER_REVIEW: ["Under review", "blue"], ESCALATED: ["Escalated", "red"],
  RESOLVED_CUSTOMER: ["Refunded", "green"], RESOLVED_SELLER: ["Closed for seller", "slate"], PAID: ["Paid", "green"], UNPAID: ["Unpaid", "amber"], REFUNDED: ["Refunded", "slate"], HIDDEN: ["Hidden", "slate"],
  QUEUED: ["Waiting", "amber"], SENT: ["Sent", "green"], FAILED: ["Not sent", "red"], DRAFT: ["Draft", "slate"], NOT_SUBMITTED: ["Not submitted", "slate"], UNVERIFIED: ["Not verified", "slate"],
};
export const METHOD = { COD: "Cash on delivery", WALLET: "Wallet", SSLCOMMERZ: "Online", BKASH: "bKash", NAGAD: "Nagad", BANK: "Bank transfer" };

export const DISTRICTS = ["Bagerhat","Bandarban","Barguna","Barishal","Bhola","Bogura","Brahmanbaria","Chandpur","Chapainawabganj","Chattogram","Chuadanga","Cox's Bazar","Cumilla","Dhaka","Dinajpur","Faridpur","Feni","Gaibandha","Gazipur","Gopalganj","Habiganj","Jamalpur","Jashore","Jhalokati","Jhenaidah","Joypurhat","Khagrachhari","Khulna","Kishoreganj","Kurigram","Kushtia","Lakshmipur","Lalmonirhat","Madaripur","Magura","Manikganj","Meherpur","Moulvibazar","Munshiganj","Mymensingh","Naogaon","Narail","Narayanganj","Narsingdi","Natore","Netrokona","Nilphamari","Noakhali","Pabna","Panchagarh","Patuakhali","Pirojpur","Rajbari","Rajshahi","Rangamati","Rangpur","Satkhira","Shariatpur","Sherpur","Sirajganj","Sunamganj","Sylhet","Tangail","Thakurgaon"];
