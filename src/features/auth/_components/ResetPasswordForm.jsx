import React from "react";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";

// LOCAL COMPONENTS
import { AuthForm } from "@/features/auth";
import { updatePassword } from "../api/authApi";

const ResetPasswordForm = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const fields = [
    {
      name: "email",
      label: "Email address",
      placeholder: "Email address",
      type: "email",
    },
    {
      name: "password",
      label: "New Password",
      placeholder: "New Password",
      type: "password",
    },
    {
      name: "confirmPassword",
      label: "Confirm Password",
      placeholder: "Confirm Password",
      type: "password",
    },
  ];

  const handleSubmit = async (values) => {
    try {
      await updatePassword({ email: values.email, password: values.password });
      enqueueSnackbar("Password updated. You can log in now.", {
        variant: "success",
      });
      navigate("/login");
    } catch (error) {
      enqueueSnackbar(error?.message || "Could not reset the password.", {
        variant: "error",
      });
    }
  };

  return (
    <AuthForm
      fields={fields}
      buttonText="Reset Password"
      onsubmit={handleSubmit}
      classField="mt-10"
      classButton="mt-20 !font-semibold !max-w-[273px]"
      mode="reset"
    />
  );
};

export default ResetPasswordForm;
