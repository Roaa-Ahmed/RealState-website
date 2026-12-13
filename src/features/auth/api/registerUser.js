// LOCAL COMPONENTS
import normalizeError from "@/utils/normalizeError";
import { registerAccount } from "./localAuth";

const registerUser = async (userData) => {
  try {
    return await registerAccount(userData);
  } catch (error) {
    throw normalizeError(error);
  }
};

export default registerUser;
