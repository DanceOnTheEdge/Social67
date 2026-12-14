/**
 * Checks the calendar sign-up form (decision 0009). Pure, so it can be unit-tested. Returns
 * null when something is wrong; the form then asks the person to check what they typed.
 */
export interface Signup {
  firstName: string;
  email: string;
}

const NAME_MAX = 50;
const EMAIL_MAX = 254;
// One @, no spaces, a dot in the domain: the mail-domain check does the rest.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// The name is used in "Hi …" in the monthly email: no links, addresses or markup.
const NOT_A_NAME = /https?:|www\.|@|[<>{}[\]\\/]/i;

export function parseSignupForm(formData: FormData): Signup | null {
  const firstName = String(formData.get("firstName") ?? "")
    .replace(/\s+/g, " ")
    .trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!firstName || firstName.length > NAME_MAX || NOT_A_NAME.test(firstName)) return null;
  if (email.length > EMAIL_MAX || !EMAIL.test(email)) return null;
  return { firstName, email };
}
