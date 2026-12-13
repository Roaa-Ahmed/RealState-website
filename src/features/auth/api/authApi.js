// Login, signup and password reset are handled locally in the browser.
// See ./localAuth.js for how accounts and password hashes are stored.
export {
  findUser,
  findUsersByEmail,
  loginUser,
  updatePassword,
  toSessionUser,
} from "./localAuth";
