import { FormEvent, useState } from "react"
import { Panel } from "@/app/components/Panel"
import { Auth } from "./Auth"

interface SignInModalProps {
    onSignIn: () => unknown
}

export function SignInModal(props: SignInModalProps) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [passwordConfirmation, setPasswordConfirmation] = useState('')
    const [confirmationCode, setConfirmationCode] = useState('s')
    const [status, setStatus] = useState<'signing-in' | 'resetting-password'>('signing-in')

    return (
        <div className='fixed top-0 left-0 z-1 w-screen h-screen flex justify-center items-center'>
            <form onSubmit={onSubmit}>
                <Panel className='flex flex-col gap-2 w-80'>
                    <p className='m-0'>
                        {status === 'signing-in' && 'Por favor, logueate para poder persistir los cambios al corcho.'}
                        {status === 'resetting-password' && 'Enviamos un código de confirmación a tu email para que puedas blanquear tu contraseña. Ingresalo y especificá una nueva contraseña.'}
                    </p>

                    <div className='flex flex-col gap-2 my-2'>
                        <label>Email</label>
                        <input
                            type='email'
                            value={email}
                            onChange={ev => setEmail(ev.target.value)}
                            required
                        />

                        {status === 'resetting-password' && (
                            <>
                                <label>Código de Confirmación</label>
                                <input
                                    value={confirmationCode}
                                    onChange={ev => setConfirmationCode(ev.target.value)}
                                    required
                                />
                            </>
                        )}

                        <label>Contraseña</label>
                        <input
                            type='password'
                            value={password}
                            onChange={ev => setPassword(ev.target.value)}
                            required
                        />

                        {status === 'resetting-password' && (
                            <>
                                <label>Confirmar Contraseña</label>
                                <input
                                    type='password'
                                    value={passwordConfirmation}
                                    onChange={ev => setPasswordConfirmation(ev.target.value)}
                                    required
                                />
                            </>
                        )}

                        {status === 'signing-in' && (
                            <p className='m-0'>
                                Olvidaste tu contraseña?
                                &nbsp;
                                <a onClick={requestPasswordReset} className='cursor-pointer text-[maroon]'>
                                    Solicitá un blanqueo de contraseña
                                </a>
                            </p>
                        )}

                        {status === 'resetting-password' && (
                            <p className='m-0'>
                                Problemas?
                                &nbsp;
                                <a onClick={requestPasswordReset} className='cursor-pointer text-[maroon]'>
                                    Reenviar código
                                </a>
                            </p>
                        )}
                    </div>

                    <button type='submit' className='cursor-pointer'>
                        Entrar
                    </button>
                </Panel>
            </form>
        </div>
    )

    async function requestPasswordReset() {
        if (!email || !isValidEmail(email)) {
            alert('Por favor ingresa un email válido para poder resetear tu contraseña.')
            return
        }

        await Auth.instance.requestPasswordReset({ email })

        setStatus('resetting-password')

        alert('Si este email corresponde a un usuario existente vas a recibir un código de confirmación')
    }

    async function onSubmit(ev: FormEvent) {
        ev.preventDefault()

        switch (status) {
            case 'signing-in': return signIn()
            case 'resetting-password': return resetPassword()
            default: throw new Error('No status this should not happen.')
        }
    }

    async function signIn() {
        try {
            await Auth.instance.signIn({ email, password })
            alert('Bienvenido!')
            props.onSignIn()
        } catch (error) {
            console.error(new Error('Login error', { cause: error }))
            alert('Hubo un error durante el login. Por favor revisá tus datos. Si el problema persiste contacttate con un administrador')
        }
    }

    async function resetPassword() {
        if (password !== passwordConfirmation) {
            alert('Las contraseñas no coinciden')
            return
        }

        await Auth.instance.confirmResetPassword({
            email,
            code: confirmationCode,
            newPassword: password
        })

        alert('Blanqueo de contraseña exitoso! Por favor logueate de vuelta.')

        setStatus('signing-in')
    }
}

function isValidEmail(email: string) {
    return String(email)
        .toLowerCase()
        .match(
            /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        );
};