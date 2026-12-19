import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import adminApi from '../../api/adminAxios';

const AdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await adminApi.get('/admin/dashboard');
                setData(res.data);
            } catch (err) {
                setError(
                    err.response?.data?.message || 'Erreur de chargement'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) {
        return (
            <div className="container-fluid py-5">
                <div className="d-flex justify-content-center align-items-center">
                    <div
                        className="spinner-border text-success"
                        role="status"
                        aria-label="Chargement"
                    />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container-fluid px-2 px-sm-3 px-lg-4 py-3">
                <div className="alert alert-danger mb-0">
                    {error}
                </div>
            </div>
        );
    }

    const stats = data?.stats || {};

    const cards = [
        {
            title: 'Utilisateurs',
            value: stats.total_users,
            icon: 'people',
            color: 'primary',
        },
        {
            title: 'Transactions',
            value: stats.total_transactions,
            icon: 'cash-stack',
            color: 'success',
        },
        {
            title: 'Clients',
            value: stats.total_clients,
            icon: 'person-lines-fill',
            color: 'info',
        },
        {
            title: 'Factures',
            value: stats.total_factures,
            icon: 'receipt',
            color: 'warning',
        },
        {
            title: 'Nouveaux ce mois',
            value: stats.users_registered_this_month,
            icon: 'person-plus',
            color: 'secondary',
        },
        {
            title: 'Administrateurs',
            value: stats.admins_count,
            icon: 'shield-check',
            color: 'danger',
        },
    ];

    return (
        <div className="container-fluid px-2 px-sm-3 px-lg-4 py-3">

            {/* ================= HEADER ================= */}
            <div className="row align-items-center g-3 mb-4">

                {/* Titre */}
                <div className="col-12 col-lg">
                    <h2 className="fw-bold mb-1 fs-3 fs-sm-2">
                        Tableau de bord
                    </h2>

                    <p className="text-muted mb-0 small">
                        Vue d&apos;ensemble de la plateforme DjagoYelen
                    </p>
                </div>

                {/* Boutons */}
                <div className="col-12 col-lg-auto">
                    <div className="d-grid d-sm-flex gap-2">

                        <Link
                            to="/admin/users"
                            className="btn btn-success"
                        >
                            <i className="bi bi-people me-1" />
                            <span>Utilisateurs</span>
                        </Link>

                        <Link
                            to="/admin/users"
                            state={{ openCreateAdmin: true }}
                            className="btn btn-danger"
                        >
                            <i className="bi bi-shield-lock me-1" />
                            <span>Nouvel admin</span>
                        </Link>

                    </div>
                </div>
            </div>

            {/* ================= STATISTIQUES ================= */}
            <div className="row g-3 mb-4">

                {cards.map((card) => (
                    <div
                        key={card.title}
                        className="col-12 col-sm-6 col-lg-4 col-xxl-2"
                    >
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body p-3">

                                <div className="d-flex justify-content-between align-items-center gap-3">

                                    {/* Informations */}
                                    <div className="min-w-0">
                                        <p className="text-muted small mb-1 text-truncate">
                                            {card.title}
                                        </p>

                                        <h3 className="fw-bold mb-0 fs-4">
                                            {card.value ?? 0}
                                        </h3>
                                    </div>

                                    {/* Icône */}
                                    <div
                                        className={`rounded-circle bg-${card.color} bg-opacity-10 p-2 p-sm-3 flex-shrink-0`}
                                    >
                                        <i
                                            className={`bi bi-${card.icon} text-${card.color} fs-5 fs-sm-4`}
                                        />
                                    </div>

                                </div>

                            </div>
                        </div>
                    </div>
                ))}

            </div>

            {/* ================= INSCRIPTIONS ================= */}
            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white fw-bold py-3">
                    <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-graph-up text-success" />
                        <span>Inscriptions (6 derniers mois)</span>
                    </div>
                </div>

                <div className="card-body p-2 p-sm-3">

                    {data?.monthly_growth?.length ? (

                        <div className="table-responsive">
                            <table className="table table-sm table-hover align-middle mb-0">

                                <thead className="table-light">
                                    <tr>
                                        <th className="text-nowrap">
                                            Mois
                                        </th>

                                        <th className="text-nowrap">
                                            Nouveaux utilisateurs
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {data.monthly_growth.map((row) => (
                                        <tr key={row.month}>

                                            <td className="text-nowrap">
                                                {row.month}
                                            </td>

                                            <td>
                                                <span className="badge bg-success">
                                                    {row.count}
                                                </span>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>

                    ) : (

                        <div className="text-center py-4">
                            <i className="bi bi-bar-chart fs-2 text-muted" />

                            <p className="text-muted mb-0 mt-2">
                                Aucune donnée disponible.
                            </p>
                        </div>

                    )}

                </div>
            </div>

        </div>
    );
};

export default AdminDashboard;