// Logins for the accounts the tests use on the real pizza service. CI sets them
// for its throwaway database (see .github/workflows/ci.yml). Locally they fall
// back to the logins of the local development database.
// Never put a production password here: this repo is public.
export const admin = {
  email: process.env.PIZZA_ADMIN_EMAIL ?? 'a@jwt.com',
  password: process.env.PIZZA_ADMIN_PASSWORD ?? 'admin',
};
export const diner = {
  email: 'd@jwt.com',
  password: process.env.PIZZA_DINER_PASSWORD ?? 'diner',
};
export const franchisee = {
  email: 'f@jwt.com',
  password: process.env.PIZZA_FRANCHISEE_PASSWORD ?? 'franchisee',
};

// Meets the service's password rules: at least 15 characters, and not
// containing the user's email or name.
export const newUserPassword = 'a long test user password';
