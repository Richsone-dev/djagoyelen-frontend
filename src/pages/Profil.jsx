import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Swal from 'sweetalert2';
import { useLanguage } from '../context/LanguageContext.jsx';
import { getMediaUrl } from '../utils/mediaUrl';
import { useTheme } from '../context/ThemeContext';
import { Camera, KeyRound, LogOut, Mail, Pencil, Phone, Plus, Save, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import './Profil.css';

// --- SKELETON ---
const SkeletonSidebar = () => (
    <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden placeholder-glow">
        <div style={{ height: '100px', backgroundColor: '#e9ecef' }}></div>

        <div
            className="card-body text-center pt-0"
            style={{ marginTop: '-50px' }}
        >
            <div
                className="rounded-circle mx-auto mb-3 placeholder"
                style={{ width: '100px', height: '100px' }}
            ></div>

            <div className="placeholder col-8 mb-2 py-2 mx-auto"></div>
            <div className="placeholder col-5 py-2 mx-auto"></div>

            <div className="p-3 bg-light rounded-3 mt-3">
                <div className="placeholder col-12 mb-2"></div>
                <div className="placeholder col-10"></div>
            </div>
        </div>
    </div>
);

const Profil = () => {
    const navigate = useNavigate();
    const { theme: appTheme } = useTheme();

    const [user, setUser] = useState(null);
    const [clients, setClients] = useState([]);

    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [savingClient, setSavingClient] = useState(false);

    const [isEditing, setIsEditing] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);

    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);

    const [status, setStatus] = useState({
        type: '',
        msg: ''
    });

    // ---------------- PROFILE FORM ----------------
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        telephone: ''
    });

    const { t } = useLanguage();

    // ---------------- PASSWORD FORM ----------------
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        password: '',
        password_confirmation: ''
    });

    // ---------------- CLIENTS ----------------
    const [isClientModalOpen, setIsClientModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState(null);

    const [clientFormData, setClientFormData] = useState({
        nom: '',
        telephone: '',
        email: '',
        adresse: ''
    });

    const theme = {
        darkGreen: '#0A3B2F',
        orange: '#E97223',
        successGreen: '#28a745',
        bgLight: '#F8F9FA'
    };

    // ---------------- ALERT ----------------
    const showFeedback = useCallback((type, msg) => {
        setStatus({ type, msg });

        setTimeout(() => {
            setStatus({
                type: '',
                msg: ''
            });
        }, 4000);
    }, []);

    // ---------------- LOAD DATA ----------------
    const loadData = useCallback(async (showSkeleton = true) => {
        try {
            if (showSkeleton) {
                setLoading(true);
            }

            const [userRes, clientsRes] = await Promise.all([
                api.get('/user/profile'),
                api.get('/clients')
            ]);

            // Extraire les données utilisateur correctement
            const userData = userRes.data.data || userRes.data.user || userRes.data;

            console.log('User data loaded:', userData);

            setUser(userData);

            setFormData({
                name: userData?.name || '',
                email: userData?.email || '',
                telephone: userData?.telephone || ''
            });
            
            //const baseUrl = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_APP_API_URL || 'http://localhost:8000';
            const photoUrl = getMediaUrl(userData?.id_photo);
            console.log('Photo URL:', photoUrl);
            setPhotoPreview(photoUrl);

            setClients(clientsRes.data || []);
        } catch (error) {
            console.error('Load data error:', error);

            showFeedback(
                'danger',
                "Impossible de charger les données."
            );
        } finally {
            setLoading(false);
        }
    }, [showFeedback]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // ---------------- PROFILE UPDATE ----------------
    const handleUpdateProfile = async (e) => {
        e.preventDefault();

        try {
            setSavingProfile(true);

            const data = new FormData();
            data.append('name', formData.name.trim());
            data.append('email', formData.email.trim());
            data.append('telephone', formData.telephone.trim());
            
            if (photo) {
                data.append('photo', photo);
            }

            // Utilisation du spoofing de méthode pour Laravel car PUT ne supporte pas multipart/form-data nativement
            data.append('_method', 'PUT');

            const response = await api.post('/user/profile', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            // IMPORTANT :
            // on met immédiatement à jour le state
            // pour que les nouvelles données apparaissent
            const updatedUser = response.data.data;

            console.log('Updated user response:', updatedUser);

            setUser(updatedUser);
            const cachedUser = { ...updatedUser };
            delete cachedUser.id_photo;
            localStorage.setItem('user', JSON.stringify(cachedUser));
            
            const photoUrl = getMediaUrl(updatedUser.id_photo);
            console.log('Updated photo URL:', photoUrl);
            setPhotoPreview(photoUrl);

            setFormData({
                name: updatedUser.name || '',
                email: updatedUser.email || '',
                telephone: updatedUser.telephone || ''
            });

            setIsEditing(false);
            setPhoto(null);

            showFeedback(
                'success',
                'Profil mis à jour avec succès.'
            );

            // Recharger les données du profil après 500ms pour s'assurer que la photo est visible en BD
            setTimeout(() => {
                loadData(false);
            }, 500);
        } catch (error) {
            console.error(error);

            if (error.response?.status === 422) {
                const errors = error.response.data.errors;

                const firstError =
                    Object.values(errors)[0][0];

                showFeedback('danger', firstError);
            } else {
                showFeedback(
                    'danger',
                    error.response?.data?.message ||
                        'Erreur lors de la mise à jour du profil.'
                );
            }
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
            setIsEditing(true);
        }
    };

    // ---------------- PASSWORD UPDATE ----------------
    const handleUpdatePassword = async (e) => {
        e.preventDefault();

        if (
            passwordData.password !==
            passwordData.password_confirmation
        ) {
            return showFeedback(
                'danger',
                'Les mots de passe ne correspondent pas.'
            );
        }

        try {
            setSavingPassword(true);

            await api.put('/user/password', passwordData);

            setPasswordData({
                current_password: '',
                password: '',
                password_confirmation: ''
            });

            setShowPasswordForm(false);

            showFeedback(
                'success',
                'Mot de passe modifié avec succès.'
            );
        } catch (error) {
            console.error(error);

            showFeedback(
                'danger',
                error.response?.data?.message ||
                    'Erreur lors du changement de mot de passe.'
            );
        } finally {
            setSavingPassword(false);
        }
    };

    // ---------------- OPEN MODAL ----------------
    const openClientModal = (client = null) => {
        if (client) {
            setEditingClient(client);

            setClientFormData({
                nom: client.nom || '',
                telephone: client.telephone || '',
                email: client.email || '',
                adresse: client.adresse || ''
            });
        } else {
            setEditingClient(null);

            setClientFormData({
                nom: '',
                telephone: '',
                email: '',
                adresse: ''
            });
        }

        setIsClientModalOpen(true);
    };

    // ---------------- CLIENT CREATE / UPDATE ----------------
    const handleClientSubmit = async (e) => {
        e.preventDefault();

        try {
            setSavingClient(true);

            const payload = {
                nom: clientFormData.nom.trim(),
                telephone: clientFormData.telephone.trim(),
                email: clientFormData.email.trim(),
                adresse: clientFormData.adresse.trim()
            };

            let response;

            if (editingClient) {
                response = await api.put(
                    `/clients/${editingClient.id}`,
                    payload
                );

                // mise à jour instantanée locale
                setClients((prev) =>
                    prev.map((client) =>
                        client.id === editingClient.id
                            ? response.data.client || response.data
                            : client
                    )
                );

                showFeedback(
                    'success',
                    'Client mis à jour avec succès.'
                );
            } else {
                response = await api.post(
                    '/clients',
                    payload
                );

                // ajout instantané local
                setClients((prev) => [
                    response.data.client || response.data,
                    ...prev
                ]);

                showFeedback(
                    'success',
                    'Client ajouté avec succès.'
                );
            }

            setIsClientModalOpen(false);

            setClientFormData({
                nom: '',
                telephone: '',
                email: '',
                adresse: ''
            });

            setEditingClient(null);
        } catch (error) {
            console.error(error);

            if (error.response?.status === 422) {
                const errors = error.response.data.errors;

                const firstError =
                    Object.values(errors)[0][0];

                showFeedback('danger', firstError);
            } else {
                showFeedback(
                    'danger',
                    error.response?.data?.message ||
                        "Erreur lors de l'enregistrement."
                );
            }
        } finally {
            setSavingClient(false);
        }
    };

    // ---------------- DELETE CLIENT ----------------
    const handleDeleteClient = async (id) => {
        const result = await Swal.fire({
            title: 'Êtes-vous sûr ?',
            text: 'Cette action est irréversible !',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#6c757d',
            cancelButtonText: 'Annuler',
            confirmButtonText: 'Oui, supprimer'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/clients/${id}`);

                setClients((prevClients) =>
                    prevClients.filter(
                        (client) => client.id !== id
                    )
                );

                Swal.fire(
                    'Supprimé !',
                    'Le client a été supprimé.',
                    'success'
                );
            } catch (err) {
                console.error(err);

                Swal.fire(
                    'Erreur',
                    err.response?.data?.message ||
                        'Erreur lors de la suppression.',
                    'error'
                );
            }
        }
    };

    // ---------------- LOGOUT ----------------
    const handleLogout = async () => {
        const result = await Swal.fire({
            title: 'Déconnexion',
            text: 'Voulez-vous vraiment vous déconnecter ?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Oui',
            cancelButtonText: 'Annuler'
        });

        if (!result.isConfirmed) return;

        try {
            await api.post('/logout');
        } catch {
            // Même si erreur, on déconnecte côté frontend
        } finally {
            localStorage.clear();
            navigate('/login', { replace: true });
            setTimeout(() => {
                window.location.reload();
            }, 100);
        }
    };

    return (
        <div className={`profile-page ${appTheme === 'dark' ? 'profile-page-dark' : ''}`}>
            <div className="container profile-container">
                <header className="profile-page-header">
                    <div className="profile-page-mark"><Users size={20} aria-hidden="true" /></div>
                    <div>
                        <span className="profile-eyebrow">ESPACE PERSONNEL</span>
                        <h1>Mon profil</h1>
                        <p>Consultez et mettez à jour les informations de votre compte.</p>
                    </div>
                </header>

                {/* STATUS */}
                {status.msg && (
    <div className={`profile-status profile-status-${status.type}`} role="status" aria-live="polite">
        {status.msg}
    </div>
)}

<div className="row g-4 profile-grid">
    {/* SIDEBAR */}
    <div className="col-12 col-lg-4 profile-sidebar">
        {loading ? (
            <SkeletonSidebar />
        ) : (
            <div className="card profile-identity-card mb-4 overflow-hidden">
                <div
                    className="profile-cover"
                    style={{
                        backgroundColor: theme.darkGreen
                    }}
                ></div>

                <div
                    className="card-body profile-identity-body"
                >
                    <div className="profile-avatar-wrap">
                        {/* Gestion de l'affichage de la photo avec repli vers la lettre */}
                        {photoPreview ? (
                            <img
                                src={photoPreview}
                                alt={`Photo de ${user?.name || 'profil'}`}
                                className="profile-avatar"
                                /* Si l'adresse dans la BD est cassée ou inaccessible, on repasse à null */
                                onError={() => setPhotoPreview(null)} 
                            />
                        ) : (
                            <div
                                className="profile-avatar profile-avatar-fallback"
                                style={{ backgroundColor: theme.orange }}
                            >
                                {user?.name?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                        )}

                        <label
                            htmlFor="photo-upload"
                            className="profile-photo-action"
                            title="Modifier la photo de profil"
                        >
                            <Camera size={16} aria-hidden="true" />
                            <span className="visually-hidden">Modifier la photo de profil</span>
                            <input
                                id="photo-upload"
                                type="file"
                                className="d-none"
                                accept="image/*"
                                onChange={handlePhotoChange}
                            />
                        </label>
                    </div>

                    <h2 className="profile-identity-name">
                        {user?.name}
                    </h2>

                    <p className="profile-identity-email">
                        {user?.email}
                    </p>

                    <div className="profile-identity-details">
                        <div><Phone size={15} aria-hidden="true" /><span>{user?.telephone || 'Téléphone non renseigné'}</span></div>
                        <div><Users size={15} aria-hidden="true" /><span>{clients.length} client{clients.length === 1 ? '' : 's'} associé{clients.length === 1 ? '' : 's'}</span></div>
                    </div>

                    <button
                        className="profile-logout-button"
                        type="button"
                        onClick={handleLogout}
                    >
                        <LogOut size={16} aria-hidden="true" />
                        {t('logout')}
                    </button>
                </div>
            </div>
        )}

                        {/* PASSWORD */}
                        <div className="card profile-panel profile-security-card">
                            <div className="profile-panel-heading">
                                <span className="profile-panel-icon"><ShieldCheck size={18} aria-hidden="true" /></span>
                                <div><h2>{t('security')}</h2><p>Protégez votre accès.</p></div>
                            </div>

                            {!showPasswordForm ? (
                                <button
                                    className="profile-secondary-button w-100"
                                    type="button"
                                    onClick={() =>
                                        setShowPasswordForm(
                                            true
                                        )
                                    }
                                >
                                    <KeyRound size={16} aria-hidden="true" /> Changer le mot de passe
                                </button>
                            ) : (
                                <form
                                    onSubmit={
                                        handleUpdatePassword
                                    }
                                >
                                    <input
                                        type="password"
                                        className="form-control form-control-sm mb-2"
                                        placeholder="Ancien mot de passe"
                                        required
                                        value={
                                            passwordData.current_password
                                        }
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                current_password:
                                                    e.target
                                                        .value
                                            })
                                        }
                                    />

                                    <input
                                        type="password"
                                        className="form-control form-control-sm mb-2"
                                        placeholder="Nouveau mot de passe"
                                        required
                                        value={
                                            passwordData.password
                                        }
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                password:
                                                    e.target
                                                        .value
                                            })
                                        }
                                    />

                                    <input
                                        type="password"
                                        className="form-control form-control-sm mb-2"
                                        placeholder="Confirmation"
                                        required
                                        value={
                                            passwordData.password_confirmation
                                        }
                                        onChange={(e) =>
                                            setPasswordData({
                                                ...passwordData,
                                                password_confirmation:
                                                    e.target
                                                        .value
                                            })
                                        }
                                    />

                                    <div className="d-flex gap-2">
                                        <button
                                            type="submit"
                                            className="btn btn-dark btn-sm flex-grow-1 fw-bold"
                                            disabled={
                                                savingPassword
                                            }
                                        >
                                            {savingPassword
                                                ? 'Chargement...'
                                                : 'Valider'}
                                        </button>

                                        <button
                                            type="button"
                                            className="btn btn-light btn-sm border"
                                            onClick={() =>
                                                setShowPasswordForm(
                                                    false
                                                )
                                            }
                                        >
                                            Annuler
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* CONTENT */}
                    <div className="col-12 col-lg-8 profile-main">
                        {/* PROFILE */}
                        <div className="card profile-panel profile-info-panel mb-4">
                            <div className="profile-panel-header">
                                <div className="profile-panel-heading">
                                    <span className="profile-panel-icon"><Mail size={18} aria-hidden="true" /></span>
                                    <div><h2>{t('personalInfo')}</h2><p>Vos coordonnées de compte.</p></div>
                                </div>

                                {!isEditing && (
                                    <button
                                        className="profile-secondary-button"
                                        type="button"
                                        onClick={() => setIsEditing(true)}
                                    >
                                        <Pencil size={15} aria-hidden="true" />
                                        {t('edit')}
                                    </button>
                                )}
                            </div>

                            <div className="card-body profile-panel-body">
                                <form
                                    onSubmit={
                                        handleUpdateProfile
                                    }
                                >
                                    <div className="row g-3 profile-form-grid">
                                        <div className="col-12 col-md-6">
                                            <label className="form-label profile-field-label" htmlFor="profile-name">
                                                {t('name')}
                                            </label>

                                            <input
                                                id="profile-name"
                                                type="text"
                                                className={`form-control profile-field-input ${isEditing ? 'is-editing' : 'is-readonly'}`}
                                                value={
                                                    formData.name
                                                }
                                                readOnly={
                                                    !isEditing
                                                }
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        name: e
                                                            .target
                                                            .value
                                                    })
                                                }
                                                required
                                            />
                                        </div>

                                        <div className="col-12 col-md-6">
                                            <label className="form-label profile-field-label" htmlFor="profile-email">
                                                {t('email')}
                                            </label>

                                            <input
                                                id="profile-email"
                                                type="email"
                                                className={`form-control profile-field-input ${isEditing ? 'is-editing' : 'is-readonly'}`}
                                                value={
                                                    formData.email
                                                }
                                                readOnly={
                                                    !isEditing
                                                }
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        email: e
                                                            .target
                                                            .value
                                                    })
                                                }
                                                required
                                            />
                                        </div>

                                        <div className="col-12 col-md-6">
                                            <label className="form-label profile-field-label" htmlFor="profile-telephone">
                                                {t('telephone')}
                                            </label>

                                            <input
                                                id="profile-telephone"
                                                type="text"
                                                className={`form-control profile-field-input ${isEditing ? 'is-editing' : 'is-readonly'}`}
                                                value={
                                                    formData.telephone
                                                }
                                                readOnly={
                                                    !isEditing
                                                }
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        telephone:
                                                            e
                                                                .target
                                                                .value
                                                    })
                                                }
                                            />
                                        </div>

                                        {isEditing && (
                                            <div className="col-12 profile-form-actions">
                                                <button
                                                    type="submit"
                                                    className="profile-primary-button"
                                                    disabled={
                                                        savingProfile
                                                    }
                                                >
                                                    <Save size={16} aria-hidden="true" />
                                                    {savingProfile
                                                        ? 'Sauvegarde...'
                                                        : 'Sauvegarder'}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="profile-cancel-button"
                                                    onClick={() => {
                                                        setIsEditing(
                                                            false
                                                        );

                                                        setFormData(
                                                            {
                                                                name:
                                                                    user?.name ||
                                                                    '',
                                                                email:
                                                                    user?.email ||
                                                                    '',
                                                                telephone:
                                                                    user?.telephone ||
                                                                    ''
                                                            }
                                                        );
                                                    }}
                                                >
                                                    Annuler
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* CLIENTS */}
                        <div className="card profile-panel profile-clients-panel overflow-hidden">
                            <div className="profile-panel-header">
                                <div className="profile-panel-heading">
                                    <span className="profile-panel-icon"><Users size={18} aria-hidden="true" /></span>
                                    <div><h2>Partenaires & Clients</h2><p>{clients.length} contact{clients.length === 1 ? '' : 's'} dans votre répertoire.</p></div>
                                </div>

                                <button
                                    className="profile-primary-button profile-add-client"
                                    type="button"
                                    onClick={() =>
                                        openClientModal()
                                    }
                                >
                                    <Plus size={16} aria-hidden="true" />
                                    Nouveau
                                </button>
                            </div>

                            <div className="card-body profile-client-table-wrap">
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0 profile-clients-table">
                                        <thead className="table-light">
                                            <tr>
                                                <th className="ps-4">
                                                    Identité
                                                </th>

                                                <th>
                                                    Contact
                                                </th>

                                                <th className="text-end pe-4">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {loading ? (
                                                [...Array(3)].map(
                                                    (
                                                        _,
                                                        i
                                                    ) => (
                                                        <tr
                                                            key={
                                                                i
                                                            }
                                                        >
                                                            <td className="ps-4">
                                                                Chargement...
                                                            </td>
                                                        </tr>
                                                    )
                                                )
                                            ) : clients.length >
                                              0 ? (
                                                clients.map(
                                                    (
                                                        client
                                                    ) => (
                                                        <tr
                                                            key={
                                                                client.id
                                                            }
                                                        >
                                                            <td className="ps-4 py-3">
                                                                <div className="fw-bold">
                                                                    {
                                                                        client.nom
                                                                    }
                                                                </div>

                                                                <div className="small text-muted">
                                                                    {client.adresse ||
                                                                        'Aucune adresse'}
                                                                </div>
                                                            </td>

                                                            <td className="py-3">
                                                                <div className="fw-bold text-primary">
                                                                    {
                                                                        client.telephone
                                                                    }
                                                                </div>

                                                                <div className="small text-muted">
                                                                    {client.email ||
                                                                        'N/A'}
                                                                </div>
                                                            </td>

                                                            <td className="text-end pe-4 py-3">
                                                                <div className="btn-group">
                                                                    <button
                                                                        className="profile-icon-button"
                                                                        type="button"
                                                                        title={`Modifier ${client.nom}`}
                                                                        onClick={() =>
                                                                            openClientModal(
                                                                                client
                                                                            )
                                                                        }
                                                                    >
                                                                        <Pencil size={15} aria-hidden="true" />
                                                                        <span className="visually-hidden">Modifier {client.nom}</span>
                                                                    </button>

                                                                    <button
                                                                        className="profile-icon-button profile-icon-button-danger"
                                                                        type="button"
                                                                        title={`Supprimer ${client.nom}`}
                                                                        onClick={() =>
                                                                            handleDeleteClient(
                                                                                client.id
                                                                            )
                                                                        }
                                                                    >
                                                                        <Trash2 size={15} aria-hidden="true" />
                                                                        <span className="visually-hidden">Supprimer {client.nom}</span>
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )
                                                )
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan="3"
                                                        className="text-center py-5 text-muted"
                                                    >
                                                        Aucun
                                                        client
                                                        enregistré.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL */}
            {isClientModalOpen && (
                <div
                    className="modal d-block profile-modal-backdrop"
                    role="presentation"
                >
                    <div className="modal-dialog profile-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-client-modal-title">
                        <div className="modal-content profile-modal-content">
                            <form
                                onSubmit={
                                    handleClientSubmit
                                }
                            >
                                <div className="modal-header profile-modal-header">
                                    <h5 className="fw-bold mb-0" id="profile-client-modal-title">
                                        {editingClient
                                            ? 'Modifier Client'
                                            : 'Ajouter Client'}
                                    </h5>

                                    <button
                                        type="button"
                                        className="profile-modal-close"
                                        aria-label="Fermer"
                                        onClick={() =>
                                            setIsClientModalOpen(
                                                false
                                            )
                                        }
                                    ><X size={18} aria-hidden="true" /></button>
                                </div>

                                <div className="modal-body px-4 pb-4">
                                    <div className="row g-3">
                                        <div className="col-12">
                                            <label className="form-label small fw-bold">
                                                Nom
                                            </label>

                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                required
                                                value={
                                                    clientFormData.nom
                                                }
                                                onChange={(e) =>
                                                    setClientFormData(
                                                        {
                                                            ...clientFormData,
                                                            nom: e
                                                                .target
                                                                .value
                                                        }
                                                    )
                                                }
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold">
                                                Téléphone
                                            </label>

                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                required
                                                value={
                                                    clientFormData.telephone
                                                }
                                                onChange={(e) =>
                                                    setClientFormData(
                                                        {
                                                            ...clientFormData,
                                                            telephone:
                                                                e
                                                                    .target
                                                                    .value
                                                        }
                                                    )
                                                }
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold">
                                                Email
                                            </label>

                                            <input
                                                type="email"
                                                className="form-control rounded-3"
                                                value={
                                                    clientFormData.email
                                                }
                                                onChange={(e) =>
                                                    setClientFormData(
                                                        {
                                                            ...clientFormData,
                                                            email: e
                                                                .target
                                                                .value
                                                        }
                                                    )
                                                }
                                            />
                                        </div>

                                        <div className="col-12">
                                            <label className="form-label small fw-bold">
                                                Adresse
                                            </label>

                                            <input
                                                type="text"
                                                className="form-control rounded-3"
                                                value={
                                                    clientFormData.adresse
                                                }
                                                onChange={(e) =>
                                                    setClientFormData(
                                                        {
                                                            ...clientFormData,
                                                            adresse:
                                                                e
                                                                    .target
                                                                    .value
                                                        }
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-footer profile-modal-footer">
                                    <button
                                        type="button"
                                        className="profile-cancel-button"
                                        onClick={() =>
                                            setIsClientModalOpen(
                                                false
                                            )
                                        }
                                    >
                                        Annuler
                                    </button>

                                    <button
                                        type="submit"
                                        className="profile-primary-button"
                                        disabled={
                                            savingClient
                                        }
                                    >
                                        {savingClient
                                            ? 'Chargement...'
                                            : editingClient
                                            ? 'Mettre à jour'
                                            : 'Confirmer'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Profil;