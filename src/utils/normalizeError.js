const normalizeError=(error)=> {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (typeof error?.response?.data === "string") {
    return error.response.data;
  }

  if (error.message === "Network Error") {
    return "Network error. Please try again.";
  }

  // Local, non-network failures (for example the demo login saying the
  // password is wrong) already carry a message written for the user.
  if (!error?.response && typeof error?.message === "string" && error.message.trim()) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
export default normalizeError