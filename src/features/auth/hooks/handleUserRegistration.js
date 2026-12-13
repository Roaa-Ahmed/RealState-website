// EXTERNAL COMPONENTS
import { enqueueSnackbar } from "notistack";
import { flushSync } from "react-dom";
import { useCallback } from "react";

// LOCAL COMPONENTS
import normalizeError from "@/utils/normalizeError";

const HandleUserRegistration = ({
  setEmail,
  refetch,
  mutation,
  setExistEmail,
}) => {
  return useCallback(
    async (values, formData) => {
      try {
        flushSync(() => {
          setEmail(values.email);
        });
        const { data, isSuccess } = await refetch({
          queryKey: ["checkEmail", values.email],
        });

        const matches = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
            ? data
            : [];

        if (isSuccess && matches.length > 0) {
          setExistEmail?.(true);

          enqueueSnackbar("Email already exists", { variant: "info" });
          return null;
        }

        const created = await mutation.mutateAsync(values);
        setExistEmail?.(false);

        formData?.reset();

        return created;
      } catch (error) {
        throw normalizeError(error);
      }
    },
    [refetch, mutation, setEmail, setExistEmail]
  );
};
export default HandleUserRegistration;
