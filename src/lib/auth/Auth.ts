import { Amplify, ResourcesConfig } from "aws-amplify";
import { getCurrentUser, signIn, resetPassword, confirmResetPassword } from "aws-amplify/auth";

import { COGNITO_USER_POOL_APP_CLIENT_ID, COGNITO_POOL_ID } from "@/config";

const amplifyConfig: ResourcesConfig = {
    Auth: {
        Cognito: {
            userPoolId: COGNITO_POOL_ID,
            userPoolClientId: COGNITO_USER_POOL_APP_CLIENT_ID,
            signUpVerificationMethod: 'code'
        }
    }
}

Amplify.configure(amplifyConfig);

export class Auth {
    private static _instance: Auth

    static get instance() {
        if (!this._instance) this._instance = new Auth()
        return this._instance
    }

    async signIn(p: { email: string, password: string }) {
        await signIn({ username: p.email, password: p.password })
    }

    async getCurrentUser() {
        try {
            return await getCurrentUser()
        } catch (error) {
            if (
                error instanceof Error
                && error.name === 'UserUnAuthenticatedException'
            ) {
                return undefined
            }

            throw error
        }
    }

    async requestPasswordReset(p: { email: string }) {
        await resetPassword({ username: p.email })
    }

    async confirmResetPassword(p: { email: string, code: string, newPassword: string }) {
        await confirmResetPassword({
            username: p.email,
            confirmationCode: p.code,
            newPassword: p.newPassword
        })
    }
}
