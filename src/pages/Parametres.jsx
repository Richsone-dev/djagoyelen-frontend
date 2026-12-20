import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useEntreprise } from '../context/EntrepriseContext.jsx';
import { ArrowUpRight, Building2, Bell, ChevronRight, Settings2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Parametres.css';

const Parametres = () => {
    const { theme, setTheme } = useTheme();
    const { language, setLanguage, t } = useLanguage();
    const [activeTab, setActiveTab] = useState('general');
    const [status, setStatus] = useState({ type: '', msg: '' });

    const showFeedback = (msg, type = 'success') => {
        setStatus({ msg, type });
        setTimeout(() => setStatus({ msg: '', type: '' }), 3000);
    };

    // Liens du menu latéral
    const tabs = [
        { id: 'general', icon: Settings2, label: t('general') },
        { id: 'entreprise', icon: Building2, label: t('enterprise') },
        { id: 'notifications', icon: Bell, label: t('notificationSettings') },
        { id: 'securite', icon: ShieldCheck, label: t('security') }
    ];
    const activeTabConfig = tabs.find((tab) => tab.id === activeTab);

    return (
        <div className={`settings-page ${theme === 'dark' ? 'settings-page-dark' : ''}`}>
            <div className="container settings-container">
                {status.msg && (
                    <div className={`settings-toast settings-toast-${status.type}`} role="status" aria-live="polite">
                        <i className={`bi ${status.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'}`} aria-hidden="true"></i>
                        <span>{status.msg}</span>
                    </div>
                )}

                <header className="settings-page-header">
                    <div className="settings-page-mark" aria-hidden="true"><Settings2 size={20} /></div>
                    <div>
                        <p className="settings-eyebrow">ESPACE DE GESTION</p>
                        <h1>Paramètres</h1>
                        <p className="settings-page-description">Gérez vos préférences et les informations de votre espace.</p>
                    </div>
                </header>

                <div className="settings-layout">
                    <aside className="settings-sidebar">
                        <p className="settings-nav-caption">CONFIGURATION</p>
                        <nav className="settings-nav" role="tablist" aria-label="Sections des paramètres">
                            {tabs.map((tab) => {
                                const TabIcon = tab.icon;
                                const isActive = activeTab === tab.id;

                                return (
                                    <button
                                        key={tab.id}
                                        id={`settings-tab-${tab.id}`}
                                        className={`settings-nav-item ${isActive ? 'is-active' : ''}`}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        aria-controls={`settings-panel-${tab.id}`}
                                        onClick={() => setActiveTab(tab.id)}
                                    >
                                        <TabIcon className="settings-nav-icon" size={18} aria-hidden="true" />
                                        <span>{tab.label}</span>
                                        <ChevronRight className="settings-nav-chevron" size={16} aria-hidden="true" />
                                    </button>
                                );
                            })}
                        </nav>
                    </aside>

                    <main
                        className="settings-content"
                        id={`settings-panel-${activeTab}`}
                        role="tabpanel"
                        aria-labelledby={`settings-tab-${activeTab}`}
                        tabIndex={0}
                    >
                        <div className="settings-content-heading">
                            <span className="settings-content-icon" aria-hidden="true"><activeTabConfig.icon size={19} /></span>
                            <div>
                                <span className="settings-content-kicker">VOS PRÉFÉRENCES</span>
                                <h2>{activeTabConfig.label}</h2>
                            </div>
                        </div>
                        <div className="settings-content-body">
                            {activeTab === 'general' && <GeneralSettings theme={theme} setTheme={setTheme} language={language} setLanguage={setLanguage} t={t} onSave={showFeedback} />}
                            {activeTab === 'entreprise' && <EnterpriseSettings onSave={showFeedback} />}
                            {activeTab === 'notifications' && <NotificationSettings />}
                            {activeTab === 'securite' && <SecuritySettings />}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};

// --- SOUS-COMPOSANT : GÉNÉRAL ---
const GeneralSettings = ({ theme, setTheme, language, setLanguage, t, onSave }) => {
    const [currency, setCurrency] = useState(localStorage.getItem('devise') || 'FCFA (XOF)');

    const handleSave = () => {
        localStorage.setItem('devise', currency);
        onSave(t('statusSaved'));
    };

    return (
        <div className="settings-section">
            <div>
                <h3 className="settings-section-heading">Préférences de l’application</h3>
                <p className="settings-section-description">Choisissez la langue, la devise et l’apparence utilisées dans votre espace.</p>
            </div>

            <div className="settings-form-grid">
                <div className="settings-form-field">
                    <label htmlFor="settings-language">{t('language')}</label>
                    <select id="settings-language" className="form-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                        <option value="fr">Français</option>
                        <option value="en">English</option>
                    </select>
                </div>
                <div className="settings-form-field">
                    <label htmlFor="settings-currency">{t('currency')}</label>
                    <select id="settings-currency" className="form-select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                        <option>FCFA (XOF)</option>
                        <option>Euro (€)</option>
                        <option>Dollar ($)</option>
                    </select>
                </div>
            </div>

            <hr className="settings-section-divider" />
            <div>
                <h3 className="settings-section-heading">{t('appearance')}</h3>
                <p className="settings-section-description">Adaptez l’interface à votre environnement de travail.</p>
                <div className="settings-appearance-grid">
                    <button
                        className={`settings-choice ${theme === 'light' ? 'is-selected' : ''}`}
                        type="button"
                        aria-pressed={theme === 'light'}
                        onClick={() => setTheme('light')}
                    >
                        <span className="settings-choice-icon"><i className="bi bi-sun" aria-hidden="true"></i></span>
                        <span><strong>{t('light')}</strong><small>Interface claire</small></span>
                    </button>
                    <button
                        className={`settings-choice ${theme === 'dark' ? 'is-selected' : ''}`}
                        type="button"
                        aria-pressed={theme === 'dark'}
                        onClick={() => setTheme('dark')}
                    >
                        <span className="settings-choice-icon"><i className="bi bi-moon-stars" aria-hidden="true"></i></span>
                        <span><strong>{t('dark')}</strong><small>Interface sombre</small></span>
                    </button>
                </div>
            </div>

            <div className="settings-save-row">
                <button className="settings-primary-button" type="button" onClick={handleSave}>
                    <i className="bi bi-check2" aria-hidden="true"></i> {t('save')}
                </button>
            </div>
        </div>
    );
};

// --- SOUS-COMPOSANT : ENTREPRISE ---
// --- SOUS-COMPOSANT : ENTREPRISE ---
const EnterpriseSettings = ({ onSave }) => {
    const {
        entreprise,
        logoUrl,
        loading,
        hasEntreprise,
        createEntreprise,
        updateEntreprise,
    } = useEntreprise();

    const emptyInfo = { nom: '', ifu: '', tel: '', adresse: '', couleur_principale: '#198754', couleur_accent: '#E97223' };
    const [info, setInfo] = useState(emptyInfo);
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const [isBlobValid, setIsBlobValid] = useState(false);
    const [saving, setSaving] = useState(false);

    // 1. GESTION DE L'AFFICHAGE DU LOGO (useEffect sécurisé)
    useEffect(() => {
        let isMounted = true;

        const checkAndSetLogo = async () => {
            if (!logoUrl) {
                if (isMounted) {
                    setLogoPreview(null);
                    setIsBlobValid(false);
                }
                return;
            }

            // Si l'utilisateur vient de choisir un fichier local, on ne l'écrase pas avec l'URL du serveur
            if (logoFile && logoPreview?.startsWith('blob:')) {
                return;
            }

            // Si c'est un blob (ex: suite à un changement d'état externe)
            if (logoUrl.startsWith('blob:')) {
                if (isMounted) {
                    setLogoPreview(logoUrl);
                    setIsBlobValid(true);
                }
                return;
            }

            // URL distante / Chemin serveur : Affichage immédiat
            if (isMounted) {
                setLogoPreview(logoUrl);
                setIsBlobValid(true);
            }

            // Vérification HEAD en tâche de fond pour la console
            try {
                const response = await fetch(logoUrl, { method: 'HEAD' });
                if (!response.ok && isMounted && !logoFile) {
                    setLogoPreview(null);
                    setIsBlobValid(false);
                }
            } catch {
                // Erreur CORS ou réseau ignorée pour laisser l'image s'afficher
            }
        };

        if (entreprise) {
            setInfo({
                nom: entreprise.nom || '',
                ifu: entreprise.ifu || '',
                tel: entreprise.telephone || '',
                adresse: entreprise.adresse || '',
                couleur_principale: entreprise.couleur_principale || '#198754',
                couleur_accent: entreprise.couleur_accent || '#E97223',
            });
            checkAndSetLogo();
        } else if (!loading) {
            setInfo(emptyInfo);
            setLogoPreview(null);
            setIsBlobValid(false);
            setLogoFile(null);
        }

        return () => {
            isMounted = false;
        };
    }, [entreprise, logoUrl, loading]); // Ajout de logoFile retiré pour éviter les boucles de rendu lors de la sélection

    // 2. SÉLECTION D'UN NOUVEAU LOGO
    const handleLogoChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Libère la mémoire de l'ancien blob local s'il y en avait un
        if (logoPreview && logoPreview.startsWith('blob:')) {
            URL.revokeObjectURL(logoPreview);
        }

        const newUrl = URL.createObjectURL(file);
        setLogoFile(file);      // Stocke le fichier réel pour le envoyer au serveur via FormData
        setLogoPreview(newUrl); // URL temporaire pour l'affichage <img src="..." />
        setIsBlobValid(true);
    };

    // 3. ENREGISTREMENT ET ENVOI AU BACKEND
    const handleSave = async () => {
        if (!info.nom.trim()) {
            onSave('Le nom de l\'entreprise est obligatoire', 'danger');
            return;
        }

        const payload = {
            nom: info.nom.trim(),
            ifu: info.ifu.trim(),
            telephone: info.tel.trim(),
            adresse: info.adresse.trim(),
            couleur_principale: info.couleur_principale,
            couleur_accent: info.couleur_accent,
        };

        try {
            setSaving(true);
            
            // On passe "logoFile" (qui contient le fichier ou null si inchangé) à ton contexte
            if (hasEntreprise) {
                await updateEntreprise(payload, logoFile);
                onSave('Entreprise et logo mis à jour avec succès !');
            } else {
                await createEntreprise(payload, logoFile);
                onSave('Entreprise créée avec succès !');
            }
            
            // On ne réinitialise logoFile qu'APRES le succès total de la requête réseau
            setLogoFile(null);
        } catch (error) {
            console.error("Erreur complète lors de la sauvegarde :", error);
            onSave(error.response?.data?.message || 'Erreur lors de l\'enregistrement', 'danger');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-success" role="status"></div>
                <p className="text-muted mt-3 mb-0">Chargement de l'entreprise...</p>
            </div>
        );
    }

    return (
        <div className="settings-enterprise">
            <div className="settings-enterprise-heading">
                <div>
                    <h3 className="settings-section-heading">Identité de l’entreprise</h3>
                    <p className="settings-section-description">
                        {hasEntreprise
                            ? 'Modifiez les informations affichées sur vos factures et dans l\'application.'
                            : 'Créez votre entreprise pour personnaliser votre espace et vos documents.'}
                    </p>
                </div>
                {hasEntreprise && (
                    <span className="settings-enterprise-badge">
                        <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                        Entreprise active
                    </span>
                )}
            </div>

            <div className="settings-logo-upload">
                <div className="settings-logo-preview">
                    {(logoPreview && isBlobValid) ? (
                        <img 
                            src={logoPreview} 
                            alt="Logo entreprise" 
                            onError={() => {
                                // Sécurité si le blob expire
                                if (!logoFile) {
                                    setIsBlobValid(false);
                                    setLogoPreview(null);
                                }
                            }}
                        />
                    ) : (
                        <Building2 size={26} aria-hidden="true" />
                    )}
                </div>
                <div className="settings-logo-copy">
                    <h4 className="settings-section-heading">Logo de l’entreprise</h4>
                    <p className="settings-section-description">Utilisé sur vos factures et documents.</p>
                    <input type="file" id="logoUpload" hidden accept="image/*" onChange={handleLogoChange} />
                    <label htmlFor="logoUpload" className="settings-logo-action">
                        <i className="bi bi-upload" aria-hidden="true"></i>
                        {logoPreview ? 'Remplacer le logo' : 'Ajouter un logo'}
                    </label>
                </div>
            </div>

            <div className="row g-3">
                <div className="col-12">
                    <label className="form-label fw-bold small text-muted">Nom de l'entreprise</label>
                    <input
                        type="text"
                        className="form-control py-2"
                        value={info.nom}
                        onChange={(e) => setInfo({ ...info, nom: e.target.value })}
                        placeholder="Ex: Mon Entreprise SARL"
                    />
                </div>
                <div className="col-md-6">
                    <label className="form-label fw-bold small text-muted">N° IFU</label>
                    <input
                        type="text"
                        className="form-control py-2"
                        value={info.ifu}
                        onChange={(e) => setInfo({ ...info, ifu: e.target.value })}
                        placeholder="Identifiant fiscal"
                    />
                </div>
                <div className="col-md-6">
                    <label className="form-label fw-bold small text-muted">Téléphone</label>
                    <input
                        type="text"
                        className="form-control py-2"
                        value={info.tel}
                        onChange={(e) => setInfo({ ...info, tel: e.target.value })}
                        placeholder="+226 XX XX XX XX"
                    />
                </div>
                <div className="col-12">
                    <label className="form-label fw-bold small text-muted">Adresse</label>
                    <textarea
                        className="form-control py-2"
                        rows="2"
                        value={info.adresse}
                        onChange={(e) => setInfo({ ...info, adresse: e.target.value })}
                        placeholder="Ville, quartier, rue..."
                    />
                </div>
                
                {/* Charte Graphique */}
                <div className="col-12 mt-4">
                    <hr className="settings-section-divider" />
                    <h3 className="settings-section-heading">Charte graphique</h3>
                    <p className="settings-section-description mb-3">Ces couleurs seront appliquées aux factures générées.</p>
                </div>

                <div className="col-12">
                    <div className="settings-palette-layout">
                        <div className="settings-palette-reference">
                            <div className="settings-palette-logo">
                                {logoPreview && isBlobValid ? (
                                    <img src={logoPreview} alt="Logo utilisé comme référence pour la charte graphique" />
                                ) : (
                                    <Building2 size={26} aria-hidden="true" />
                                )}
                            </div>
                            <div className="settings-palette-reference-copy">
                                <span>RÉFÉRENCE COULEUR</span>
                                <p>{logoPreview && isBlobValid ? 'Comparez les teintes avec votre logo.' : 'Ajoutez un logo pour vous guider dans le choix.'}</p>
                            </div>
                        </div>

                        <div className="settings-palette-controls">
                            <div className="settings-form-field">
                                <label htmlFor="enterprise-primary-color">Couleur principale (factures)</label>
                                <div className="settings-color-field">
                                    <input
                                        id="enterprise-primary-color"
                                        type="color"
                                        className="form-control form-control-color border-0 bg-transparent p-0"
                                        value={info.couleur_principale}
                                        onChange={(e) => setInfo({ ...info, couleur_principale: e.target.value })}
                                    />
                                    <div>
                                        <span className="settings-color-value d-block">{info.couleur_principale.toUpperCase()}</span>
                                        <span className="text-muted d-block settings-color-description">En-têtes et totaux</span>
                                    </div>
                                </div>
                            </div>

                            <div className="settings-form-field">
                                <label htmlFor="enterprise-accent-color">Couleur d’accent (factures)</label>
                                <div className="settings-color-field">
                                    <input
                                        id="enterprise-accent-color"
                                        type="color"
                                        className="form-control form-control-color border-0 bg-transparent p-0"
                                        value={info.couleur_accent}
                                        onChange={(e) => setInfo({ ...info, couleur_accent: e.target.value })}
                                    />
                                    <div>
                                        <span className="settings-color-value d-block">{info.couleur_accent.toUpperCase()}</span>
                                        <span className="text-muted d-block settings-color-description">Bannières et détails</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="settings-save-row">
                <button
                    className="settings-primary-button"
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving && <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>}
                    {saving ? 'Enregistrement...' : hasEntreprise ? 'Mettre à jour' : 'Créer mon entreprise'}
                </button>
            </div>
        </div>
    );
};

// --- SOUS-COMPOSANT : NOTIFICATIONS ---
const NotificationSettings = () => {
    const [notifs, setNotifs] = useState([
        { id: 1, title: "Seuils Budgétaires", desc: "Alerte quand un budget dépasse 80%", active: true },
        { id: 2, title: "Rapports Hebdomadaires", desc: "Résumé PDF envoyé par email", active: false }
    ]);

    const [permission, setPermission] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'default');

    const toggle = (id) => {
        setNotifs(notifs.map(n => n.id === id ? { ...n, active: !n.active } : n));
    };

    const requestPermission = async () => {
        if (typeof Notification === 'undefined') return;
        try {
            const p = await Notification.requestPermission();
            setPermission(p);
        } catch (e) {
            console.warn('Notification permission error', e);
        }
    };

    return (
        <div className="settings-section">
            <div>
                <h3 className="settings-section-heading">Alertes et notifications</h3>
                <p className="settings-section-description">Choisissez les alertes affichées dans votre espace.</p>
            </div>

            <div className="settings-option-list">
                {notifs.map((notification) => (
                    <div className="settings-option-row" key={notification.id}>
                        <div>
                            <h4>{notification.title}</h4>
                            <p>{notification.desc}</p>
                        </div>
                        <label className="settings-switch-label">
                            <span className="visually-hidden">{notification.title}</span>
                            <input
                                className="settings-switch"
                                type="checkbox"
                                role="switch"
                                checked={notification.active}
                                onChange={() => toggle(notification.id)}
                            />
                        </label>
                    </div>
                ))}
            </div>

            <div className="settings-browser-permission">
                <div className="settings-permission-icon"><Bell size={18} aria-hidden="true" /></div>
                <div className="settings-permission-copy">
                    <h4>Notifications du navigateur</h4>
                    <p>
                        {permission === 'granted'
                            ? 'Les notifications sont autorisées dans ce navigateur.'
                            : permission === 'denied'
                                ? 'Les notifications sont bloquées dans les paramètres du navigateur.'
                                : 'Autorisez les notifications pour recevoir des alertes dans votre navigateur.'}
                    </p>
                </div>
                {permission === 'default' && typeof Notification !== 'undefined' && (
                    <button className="settings-secondary-button" type="button" onClick={requestPermission}>
                        Autoriser
                    </button>
                )}
            </div>
        </div>
    );
};

// --- SOUS-COMPOSANT : SÉCURITÉ ---
const SecuritySettings = () => {
    return (
        <div className="settings-security">
            <div className="settings-security-mark"><ShieldCheck size={25} aria-hidden="true" /></div>
            <div className="settings-security-copy">
                <h3 className="settings-section-heading">Accès au compte</h3>
                <p className="settings-section-description">
                    Gérez vos informations de connexion et votre mot de passe depuis votre profil.
                </p>
                <Link className="settings-secondary-button" to="/profil">
                    Ouvrir mon profil <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
            </div>
        </div>
    );
};

export default Parametres;