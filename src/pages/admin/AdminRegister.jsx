import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import logo from '../../assets/djago-logo.jpeg';
import './AdminRegister.css';

const AdminRegister = () => {
    const [form, setForm] = useState({
        name: '',
        email: '',
        telephone: '',
        password: '',
        password_confirmation: '',
    });
    const [secret, setSecret] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [showSecret, setShowSecret] = useState(false);

    const handleChange = (event) => {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess(false);

        if (form.password !== form.password_confirmation) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }

        setLoading(true);

        try {
            await api.post(
                '/admin/setup/create',
                {
                    name: form.name,
                    email: form.email,
                    telephone: form.telephone || null,
                    password: form.password,
                },
                { headers: { 'X-Admin-Setup-Secret': secret } }
            );
            setSecret('');
            setForm((current) => ({
                ...current,
                password: '',
                password_confirmation: '',
            }));
            setSuccess(true);
        } catch (err) {
            const validationMessage = Object.values(err.response?.data?.errors || {})
                .flat()[0];
            setError(
                validationMessage ||
                    err.response?.data?.message ||
                    'Impossible de créer le compte administrateur. Réessayez.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="admin-register-page">
            <div className="admin-register-shell">
                <aside className="admin-register-brand">
                    <div className="admin-register-brand-header">
                        <img src={logo} alt="" className="admin-register-logo" />
                        <div className="admin-register-wordmark" aria-label="DjagoYelen">
                            <span>Djago</span>
                            <strong>Yelen</strong>
                        </div>
                    </div>

                    {/* <div className="admin-register-brand-copy">
                        <span className="admin-register-kicker">
                            <span className="admin-register-kicker-dot" />
                            ESPACE D&apos;ADMINISTRATION
                        </span>
                        <h1>Un accès de confiance, pour une gestion sereine.</h1>
                        <p>
                            Créez un accès dédié à la gestion de DjagoYelen, avec les
                            précautions nécessaires pour protéger votre espace.
                        </p>

                        <ul className="admin-register-trust-list">
                            <li>
                                <i className="bi bi-shield-check" aria-hidden="true" />
                                Création réservée aux personnes autorisées
                            </li>
                            <li>
                                <i className="bi bi-lock" aria-hidden="true" />
                                Clé secrète transmise uniquement à l&apos;envoi
                            </li>
                            <li>
                                <i className="bi bi-person-check" aria-hidden="true" />
                                Accès administrateur distinct de votre compte utilisateur
                            </li>
                        </ul>
                    </div>

                    <p className="admin-register-brand-note">
                        <i className="bi bi-info-circle" aria-hidden="true" />
                        Utilisez cette page uniquement sur une connexion sécurisée HTTPS.
                    </p> */}
                </aside>

                <section className="admin-register-form-panel" aria-labelledby="admin-register-title">
                    <div className="admin-register-form-content">
                        <header className="admin-register-heading">
                            <span className="admin-register-eyebrow">
                                <i className="bi bi-shield-lock" aria-hidden="true" />
                                CRÉATION SÉCURISÉE
                            </span>
                            <h2 id="admin-register-title">Créer un compte administrateur</h2>
                            <p>
                                Renseignez les informations du compte, puis confirmez votre
                                autorisation avec la clé de configuration.
                            </p>
                        </header>

                        {error && (
                            <div className="admin-register-alert admin-register-alert-error" role="alert">
                                <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />
                                <span>{error}</span>
                            </div>
                        )}

                        {success && (
                            <div
                                className="admin-register-alert admin-register-alert-success"
                                role="status"
                                aria-live="polite"
                            >
                                <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                <span>
                                    Compte administrateur créé. Vous pouvez maintenant vous{' '}
                                    <Link to="/admin/login">connecter</Link>.
                                </span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="admin-register-form">
                            <div className="admin-register-section-heading">
                                <span className="admin-register-step">01</span>
                                <div>
                                    <h3>Informations du compte</h3>
                                    <p>Les champs marqués d&apos;un astérisque sont obligatoires.</p>
                                </div>
                            </div>

                            <div className="admin-register-fields">
                                <div className="admin-register-field">
                                    <label htmlFor="admin-register-name">
                                        Nom complet <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="admin-register-name"
                                        name="name"
                                        type="text"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Ex. Aïcha Traoré"
                                        autoComplete="name"
                                        maxLength={255}
                                        required
                                    />
                                </div>

                                <div className="admin-register-field">
                                    <label htmlFor="admin-register-email">
                                        Adresse e-mail <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="admin-register-email"
                                        name="email"
                                        type="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="nom@exemple.com"
                                        autoComplete="email"
                                        required
                                    />
                                </div>

                                <div className="admin-register-field">
                                    <label htmlFor="admin-register-phone">
                                        Téléphone <span className="admin-register-optional">Facultatif</span>
                                    </label>
                                    <input
                                        id="admin-register-phone"
                                        name="telephone"
                                        type="tel"
                                        value={form.telephone}
                                        onChange={handleChange}
                                        placeholder="+225 00 00 00 00"
                                        autoComplete="tel"
                                    />
                                </div>

                                <div className="admin-register-field">
                                    <label htmlFor="admin-register-password">
                                        Mot de passe <span aria-hidden="true">*</span>
                                    </label>
                                    <div className="admin-register-input-with-action">
                                        <input
                                            id="admin-register-password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={form.password}
                                            onChange={handleChange}
                                            autoComplete="new-password"
                                            minLength={8}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="admin-register-visibility"
                                            onClick={() => setShowPassword((visible) => !visible)}
                                            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                                            aria-pressed={showPassword}
                                        >
                                            <i
                                                className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                    <span className="admin-register-field-help">8 caractères minimum.</span>
                                </div>

                                <div className="admin-register-field">
                                    <label htmlFor="admin-register-password-confirmation">
                                        Confirmer le mot de passe <span aria-hidden="true">*</span>
                                    </label>
                                    <div className="admin-register-input-with-action">
                                        <input
                                            id="admin-register-password-confirmation"
                                            name="password_confirmation"
                                            type={showConfirmation ? 'text' : 'password'}
                                            value={form.password_confirmation}
                                            onChange={handleChange}
                                            autoComplete="new-password"
                                            minLength={8}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="admin-register-visibility"
                                            onClick={() => setShowConfirmation((visible) => !visible)}
                                            aria-label={showConfirmation ? 'Masquer la confirmation' : 'Afficher la confirmation'}
                                            aria-pressed={showConfirmation}
                                        >
                                            <i
                                                className={`bi ${showConfirmation ? 'bi-eye-slash' : 'bi-eye'}`}
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="admin-register-secret-card">
                                <div className="admin-register-secret-heading">
                                    <span className="admin-register-secret-icon">
                                        <i className="bi bi-key-fill" aria-hidden="true" />
                                    </span>
                                    <div>
                                        <label htmlFor="admin-register-secret">
                                            Clé secrète de configuration <span aria-hidden="true">*</span>
                                        </label>
                                        <p>Elle confirme que vous êtes autorisé à créer cet accès.</p>
                                    </div>
                                </div>

                                <div className="admin-register-input-with-action">
                                    <input
                                        id="admin-register-secret"
                                        type={showSecret ? 'text' : 'password'}
                                        value={secret}
                                        onChange={(event) => setSecret(event.target.value)}
                                        autoComplete="off"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="admin-register-visibility"
                                        onClick={() => setShowSecret((visible) => !visible)}
                                        aria-label={showSecret ? 'Masquer la clé secrète' : 'Afficher la clé secrète'}
                                        aria-pressed={showSecret}
                                    >
                                        <i
                                            className={`bi ${showSecret ? 'bi-eye-slash' : 'bi-eye'}`}
                                            aria-hidden="true"
                                        />
                                    </button>
                                </div>
                                <p className="admin-register-secret-note">
                                    <i className="bi bi-shield-lock" aria-hidden="true" />
                                    Non enregistrée dans le navigateur et jamais intégrée à l&apos;application.
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="admin-register-submit"
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                        Création en cours...
                                    </>
                                ) : (
                                    <>
                                        Créer le compte
                                        <i className="bi bi-arrow-right" aria-hidden="true" />
                                    </>
                                )}
                            </button>
                        </form>

                        <footer className="admin-register-footer">
                            <Link to="/admin/login">
                                <i className="bi bi-arrow-left" aria-hidden="true" />
                                Retour à la connexion administrateur
                            </Link>
                            <span>DjagoYelen · Espace sécurisé</span>
                        </footer>
                    </div>
                </section>
            </div>
        </main>
    );
};

export default AdminRegister;
