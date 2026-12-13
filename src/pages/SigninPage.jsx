import {AuthLayoutPage,HaveAccount,SigninForm} from '@/features/auth'
import React from 'react'

const SigninPage = () => {



  return (
<AuthLayoutPage imagePosition='right'>
    <h1 className="text-[calc(26px*var(--type-scale))] text-center font-medium capitalize
               text-[rgba(13,4,31,1)] mx-auto">
                login
              </h1>

              <SigninForm />
              <HaveAccount
                text="Don’t have an account?"
                textLink="Sign up"
                hrf="/signup"
              />
</AuthLayoutPage>  )
}

export default SigninPage