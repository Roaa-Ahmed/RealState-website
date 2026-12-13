import React, { useState } from "react";

// LOCAL COMPONENTS
import {
  SignupForm,
  HaveAccount,
  AuthLayoutPage,
  useRegisterUser,
  useAuth,
  useCheckEmail,
} from "@/features/auth";

const SignupPage = () => {
  const [existEmail, setExistEmail] = useState(false);
  const mutation = useRegisterUser();
  const { email, setEmail } = useAuth();
  const { refetch } = useCheckEmail(email);

  return (
    <AuthLayoutPage imagePosition="left">
      <h1
        className="text-[calc(26px*var(--type-scale))] text-center font-medium capitalize
               text-[rgba(13,4,31,1)] mx-auto"
      >
        Create account
      </h1>

      <SignupForm
        existEmail={existEmail}
        setExistEmail={setExistEmail}
        setEmail={setEmail}
        refetch={refetch}
        mutation={mutation}
      />

      <HaveAccount
        text="Already have an account?"
        textLink="Log in"
        hrf="/login"
      />
    </AuthLayoutPage>
  );
};

export default SignupPage;
