import { useQuery } from "@tanstack/react-query";

// LOCAL COMPONENTS
import { findUsersByEmail } from "@/features/auth/api/localAuth";

const checkEmailRequest = async ({ email }) => {
  const users = await findUsersByEmail(email);
  // Same shape the forms already expect: { data: [...] }.
  return { data: users, isSuccess: true };
};

const useCheckEmail = (email) => {
  const checkEmail = useQuery({
    queryKey: ["checkEmail", email],
    queryFn: ({ signal }) => checkEmailRequest({ email, signal }),
    enabled: false,
    retry: false,
  });
  return checkEmail;
};

export default useCheckEmail;
