import { useRef, useState } from "react";
import { SignInModal } from "./SignInModal";

interface Deferred<T> {
    promise: Promise<T>
    resolve: () => void
}

export function useAuth() {
    const [showSignInModal, setShowSignInModal] = useState(false)

    const signedInDeferred = useRef<Deferred<void>>((() => {
        let resolve
        const promise = new Promise<void>(res => resolve = res)
        if (!resolve) throw new Error('This should not happen')
        return { promise, resolve }
    })())

    return {
        signInModal: getSignInModal(),
        askForUserSignIn
    }

    function getSignInModal() {
        if (!showSignInModal) return null
        return (
            <SignInModal
                onSignIn={() => {
                    setShowSignInModal(false)
                    signedInDeferred.current.resolve()
                }}
            />
        )
    }

    function askForUserSignIn(): Promise<void> {
        setShowSignInModal(true)
        return signedInDeferred.current.promise
    }
}
