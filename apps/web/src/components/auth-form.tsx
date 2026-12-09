import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { HeartHandshake, ArrowLeft, Users, KeyRound } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useFormSubmission } from '@/hooks/use-form-submission';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';

type Mode = 'choose' | 'join' | 'login' | 'signup' | 'reset';

const PENDING_JOIN_KEY = 'pendingJoinCode';

export function AuthForm() {
	const [mode, setMode] = useState<Mode>('choose');
	const navigate = useNavigate();
	const auth = useAuth();

	// Join-code step state (separate from the auth form, which only runs after a
	// code is confirmed). Kept in React state for display and in localStorage so
	// the post-auth join survives the sign-in round-trip.
	const [joinCode, setJoinCode] = useState('');
	const [joinError, setJoinError] = useState('');
	const [joinChecking, setJoinChecking] = useState(false);

	const form = useFormSubmission({
		submit: async (_v, data) => {
			const email = String(data.get('email'));
			if (mode === 'reset') {
				await pb.collection('users').requestPasswordReset(email);
				return;
			}
			if (mode === 'signup') {
				await auth.signup(email, String(data.get('password')), { name: data.get('name') });
			} else {
				await auth.login(email, String(data.get('password')));
			}

			// If the visitor came from the "join with code" path, complete the join
			// now that they are authenticated. The hook validates the code again and
			// adds them to the family's members.
			const pending = localStorage.getItem(PENDING_JOIN_KEY);
			if (pending) {
				localStorage.removeItem(PENDING_JOIN_KEY);
				try {
					await pb.collection('care_joins').create({ owner: pb.authStore.record?.id, code: pending });
				} catch {
					// A validated code rarely fails here; if it does, /cuidados shows the
					// onboarding so they can re-enter the code from the family manager.
				}
			}
			navigate('/cuidados');
		},
	});

	async function checkCode(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const code = joinCode.trim();
		if (code.length < 24) {
			setJoinError('El código es demasiado corto. Verifícalo con quien creó el espacio.');
			return;
		}
		setJoinChecking(true);
		setJoinError('');
		try {
			const res = await fetch('/api/family/check-code', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ code }),
			});
			const data = (await res.json()) as { valid?: boolean; error?: string };
			if (data.valid) {
				localStorage.setItem(PENDING_JOIN_KEY, code);
				setMode('signup');
			} else {
				setJoinError(
					'El código no es válido o no corresponde a un espacio familiar. Verifícalo con quien lo creó e inténtalo de nuevo.',
				);
			}
		} catch {
			setJoinError('No se pudo validar el código. Revisa tu conexión e inténtalo de nuevo.');
		} finally {
			setJoinChecking(false);
		}
	}

	const heading =
		mode === 'signup'
			? 'Comencemos a cuidar.'
			: mode === 'reset'
				? 'Recupera tu acceso.'
				: mode === 'join'
					? 'Unirme con un código'
					: mode === 'choose'
						? '¿Cómo quieres empezar?'
						: 'Qué bueno tenerte cerca.';

	const subheading =
		mode === 'reset'
			? 'Te enviaremos un enlace para crear una nueva contraseña.'
			: mode === 'join'
				? 'Introduce el código que te compartió un familiar para unirte a su espacio.'
				: mode === 'choose'
					? 'Elige cómo quieres cuidar en familia. Ambas opciones crean tu acceso privado.'
					: 'Un espacio privado para las personas que más quieres.';

	return (
		<main className="auth-page">
			<Link to="/" className="back-link">
				<ArrowLeft size={17} /> Volver al ejemplo
			</Link>
			<section className="auth-card">
				<HeartHandshake size={38} />
				<h1>{heading}</h1>
				<p>{subheading}</p>

				{mode === 'choose' && (
					<div className="choose-options">
						<button type="button" className="choose-option" onClick={() => setMode('signup')}>
							<span className="choose-icon">
								<Users size={26} />
							</span>
							<span className="choose-text">
								<strong>Crear un espacio familiar</strong>
								<small>Crea un espacio privado y comparte un código con tu familia.</small>
							</span>
						</button>
						<button type="button" className="choose-option" onClick={() => setMode('join')}>
							<span className="choose-icon">
								<KeyRound size={26} />
							</span>
							<span className="choose-text">
								<strong>Unirme con un código</strong>
								<small>Ya te invitaron. Introduce tu código para unirte al espacio.</small>
							</span>
						</button>
					</div>
				)}

				{mode === 'join' && (
					<form className="stack-form" onSubmit={checkCode}>
						<label>
							Código de invitación
							<input
								name="code"
								required
								minLength={24}
								value={joinCode}
								onChange={(e) => setJoinCode(e.target.value)}
								placeholder="Pega aquí el código que te compartieron"
								autoComplete="off"
							/>
							<small>Pídelo a quien creó el espacio familiar.</small>
						</label>
						{joinError && (
							<p role="alert" className="error-message">
								{joinError}
							</p>
						)}
						<button className="primary-btn" disabled={joinChecking}>
							{joinChecking ? 'Comprobando…' : 'Validar código'}
						</button>
						<button
							type="button"
							className="text-link"
							onClick={() => {
								setMode('choose');
								setJoinError('');
								setJoinCode('');
							}}
						>
							<ArrowLeft size={15} /> Volver
						</button>
					</form>
				)}

				{mode !== 'choose' && mode !== 'join' && (
					<>
						{mode !== 'reset' && (
							<div className="segmented">
								<button
									className={mode === 'login' ? 'selected' : ''}
									onClick={() => {
										setMode('login');
										form.reset();
									}}
								>
									Iniciar sesión
								</button>
								<button
									className={mode === 'signup' ? 'selected' : ''}
									onClick={() => {
										setMode('signup');
										form.reset();
									}}
								>
									Crear cuenta
								</button>
							</div>
						)}
						<form className="stack-form" onSubmit={form.onSubmit}>
							<input {...form.honeypotProps} />
							{mode === 'signup' && (
								<label>
									Tu nombre
									<input required name="name" autoComplete="name" />
								</label>
							)}
							<label>
								Correo electrónico
								<input required name="email" type="email" autoComplete="email" placeholder="tu@correo.com" />
							</label>
							{mode !== 'reset' && (
								<label>
									Contraseña
									<input
										name="password"
										type="password"
										required
										minLength={8}
										autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
									/>
									<small>Al menos 8 caracteres.</small>
								</label>
							)}
							{form.isError && (
								<ErrorNotice
									form={form}
									mode={mode}
									onSwitchLogin={() => {
										setMode('login');
										form.reset();
									}}
								/>
							)}
							{form.isSuccess && mode === 'reset' && (
								<p role="status">Si existe una cuenta con este correo, recibirás el enlace de recuperación.</p>
							)}
							<button className="primary-btn" disabled={form.isSubmitting}>
								{form.isSubmitting
									? 'Un momento…'
									: mode === 'signup'
										? 'Crear mi cuenta'
										: mode === 'reset'
											? 'Enviar enlace'
											: 'Entrar a mi familia'}
							</button>
						</form>
						<button
							className="text-link"
							onClick={() => {
								setMode(mode === 'reset' ? 'login' : 'reset');
								form.reset();
							}}
						>
							{mode === 'reset' ? 'Volver a iniciar sesión' : '¿Olvidaste tu contraseña?'}
						</button>
					</>
				)}

				<small className="auth-foot">Tus datos médicos no se muestran públicamente.</small>
			</section>
		</main>
	);
}

type FormState = ReturnType<typeof useFormSubmission>;

/** Maps PocketBase / network errors to a clear Spanish message, with a quick
 * switch to login when the email is already registered. */
function ErrorNotice({
	form,
	mode,
	onSwitchLogin,
}: {
	form: FormState;
	mode: 'login' | 'signup' | 'reset';
	onSwitchLogin: () => void;
}) {
	const emailError = form.fieldErrors.email ?? '';
	const emailTaken = /unique|ya existe|registrado/i.test(emailError);

	let message: string;
	if (form.errorStatus === 0) {
		message = 'Sin conexión. Revisa tu internet e inténtalo de nuevo.';
	} else if (emailTaken) {
		message =
			mode === 'signup'
				? 'Este correo ya está registrado. Inicia sesión para continuar uniéndote al espacio familiar.'
				: 'Este correo ya está registrado. Puedes iniciar sesión para continuar.';
	} else if (form.fieldErrors.password) {
		message = 'La contraseña no es válida. Usa al menos 8 caracteres.';
	} else if (form.fieldErrors.email) {
		message = 'El correo no es válido. Revísalo e inténtalo de nuevo.';
	} else if (form.fieldErrors.name) {
		message = 'Falta tu nombre. Complétalo para continuar.';
	} else if (form.errorStatus === 400) {
		message = 'Revisa los datos. Si ya tienes una cuenta, inicia sesión.';
	} else {
		message = 'No se pudo completar. Intenta nuevamente en un momento.';
	}

	return (
		<div className="error-message" role="alert">
			<p>{message}</p>
			{emailTaken && mode === 'signup' && (
				<button type="button" className="text-link" onClick={onSwitchLogin}>
					Ir a iniciar sesión
				</button>
			)}
		</div>
	);
}
