import React from "react";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";

// LOCAL COMPONENTS
import { AuthForm, HandleUserRegistration, useAuth } from "@/features/auth";
import { toSessionUser } from "../api/authApi";

const SignupForm = ({ existEmail, setExistEmail, setEmail, refetch, mutation }) => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const setUser = useAuth((s) => s.setUser);

  const fields = [
    {
      name: "name",
      label: "Full name",
      placeholder: "Full name",
      type: "text",
    },
    {
      name: "email",
      label: "Email address",
      placeholder: "Email address",
      type: "email",
    },
    {
      name: "password",
      label: "Password",
      placeholder: "Password",
      type: "password",
    },
  ];

  const register = HandleUserRegistration({
    setEmail,
    refetch,
    mutation,
    setExistEmail,
  });

  const handleSubmit = async (values, formData) => {
    const created = await register(values, formData);

    if (created) {
      setUser(toSessionUser(created));
      enqueueSnackbar("Account created. Welcome to Hub Estate Real!", {
        variant: "success",
      });
      navigate("/");
    }
  };

  return (
    <AuthForm
      buttonText="Create account"
      fields={fields}
      onsubmit={handleSubmit}
      existEmail={existEmail}
      setExistEmail={setExistEmail}
    />
  );
};

export default SignupForm;
