// French for Schools: who may open it.
// SayBon staff (the two emails below) always get in. A partner school gets in with its School Master Key,
// and each of its students with their own student key (see /schools/ and school-routes.js on the server).
export const SCHOOLS_ADMIN_EMAIL = "saybon.fr@gmail.com";
export const SCHOOLS_ALLOWED_EMAILS = [SCHOOLS_ADMIN_EMAIL, "adlaideduah@gmail.com"];
export const SCHOOLS_API = "https://saybonapp-server.onrender.com";

export const SCHOOLS_LEVELS = [
  { id: "a0", label: "A0", sub: "Absolute Beginner", c: "#14513c" },
  { id: "a1", label: "A1", sub: "Beginner", c: "#1b6b4d" },
  { id: "a2", label: "A2", sub: "Elementary", c: "#23805c" },
  { id: "b1", label: "B1", sub: "Intermediate", c: "#2c9670" },
  { id: "b2", label: "B2", sub: "Upper Intermediate", c: "#36ab82" }
];
export const SCHOOLS_LESSONS = 25;

function norm(u){ return String((u && u.email) || "").trim().toLowerCase(); }
export function isSchoolsAdmin(user){ return norm(user) === SCHOOLS_ADMIN_EMAIL; }
export function isSchoolsAllowed(user){ return SCHOOLS_ALLOWED_EMAILS.indexOf(norm(user)) !== -1; }
