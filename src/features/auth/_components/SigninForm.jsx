import React from "react";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";

// LOCAL COMPONENTS
import { AuthForm, useAuth } from "@/features/auth";
import { loginUser, toSessionUser } from "../api/authApi";

const SigninForm = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const setUser = useAuth((s) => s.setUser);

  const fields = [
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

  const handleSubmit = async (values) => {
    try {
      const user = await loginUser(values);
      setUser(toSessionUser(user));
      enqueueSnackbar(`Welcome back, ${user.name?.split(" ")[0] || "there"}!`, {
        variant: "success",
      });
      navigate("/");
    } catch (error) {
      enqueueSnackbar(error?.message || "Login failed. Please try again.", {
        variant: "error",
      });
    }
  };

  return (
    <AuthForm
      fields={fields}
      buttonText="Login"
      onsubmit={handleSubmit}
      isLogin={true}
      mode="login"
    />
  );
};

export default SigninForm;
