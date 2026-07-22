export const DEFAULT_ROLE_OPTIONS = ["Full Stack Developer", "Frontend Developer", "Backend Developer"];

export const OBSOLETE_TEMPLATE_NAMES = ["Vishal Patil Job Application", "Remote", "Internship"];

export const ROLE_TEMPLATE_SUBJECT = "Application for {{role}} Position";

export const ROLE_TEMPLATE_BODY = `Hello,
I hope you are doing well.
I am {{senderName}}, a Full Stack Developer with experience in React.js, Node.js, Express.js, PostgreSQL, MongoDB, REST APIs, and JavaScript.

I am currently exploring new opportunities and would like to express my interest in any suitable {{opportunityRole}} positions.

Please find my resume attached for your review.

I would be grateful for an opportunity to discuss how my skills and experience can contribute to your team.

Thank you for your time and consideration.

{{signature}}`;

export function normalizeRoleName(role: string) {
  return role.trim().toLowerCase().replace(/\s+/g, " ");
}

export function getRoleOptions(existingNames: string[] = []) {
  const roles = [...DEFAULT_ROLE_OPTIONS, ...existingNames.map((name) => name.trim()).filter(Boolean)];
  return Array.from(new Map(roles.map((role) => [normalizeRoleName(role), role])).values());
}

export function getRoleTemplateName(role: string) {
  const normalized = normalizeRoleName(role);
  return DEFAULT_ROLE_OPTIONS.find((option) => normalizeRoleName(option) === normalized) ?? role.trim();
}

export function getOpportunityRole(role: string) {
  const normalized = normalizeRoleName(role);
  if (normalized.includes("full")) return "MERN Stack Developer";
  if (normalized.includes("front")) return "Frontend Developer";
  if (normalized.includes("back")) return "Backend Developer";
  return role.trim() || "Developer";
}
