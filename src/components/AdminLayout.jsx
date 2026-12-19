import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import adminApi from '../api/adminAxios';

const AdminLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const adminUser = JSON.parse(
        localStorage.getItem('admin_user') || '{}'
    );

    // État de la sidebar
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Détecter automatiquement les petits écrans
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 992) {
                setSidebarOpen(false);
            } else {
                setSidebarOpen(true);
            }
        };

        handleResize();

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const colors = {
        darkGreen: '#0A3B2F',
        orange: '#E97223',
    };

    const links = [
        {
            path: '/admin/dashboard',
            label: 'Tableau de bord',
            icon: 'speedometer2',
        },
        {
            path: '/admin/users',
            label: 'Utilisateurs',
            icon: 'people',
        },
    ];

    const handleLogout = async () => {
        try {
            await adminApi.post('/logout');
        } catch {
            // ignore
        } finally {
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_user');

            navigate('/admin/login', {
                replace: true,
            });
        }
    };

    const handleNavigation = () => {
        // Fermer automatiquement la sidebar sur mobile
        if (window.innerWidth < 992) {
            setSidebarOpen(false);
        }
    };

    return (
        <>
            {/* =====================================================
                STYLES RESPONSIVE
            ====================================================== */}
            <style>
                {`

                    /* ================================
                       LAYOUT PRINCIPAL
                    ================================= */

                    .admin-layout {
                        min-height: 100vh;
                        display: flex;
                        background-color: #f4f6f8;
                        position: relative;
                    }


                    /* ================================
                       SIDEBAR
                    ================================= */

                    .admin-sidebar {
                        width: 260px;
                        min-width: 260px;
                        height: 100vh;

                        background-color: ${colors.darkGreen};

                        color: white;

                        display: flex;
                        flex-direction: column;

                        position: sticky;
                        top: 0;

                        z-index: 1050;

                        box-shadow: 2px 0 10px rgba(0, 0, 0, 0.08);

                        transition:
                            width 0.3s ease,
                            min-width 0.3s ease,
                            transform 0.3s ease;
                    }


                    /* Sidebar réduite sur desktop */
                    .admin-sidebar.collapsed {
                        width: 75px;
                        min-width: 75px;
                    }


                    /* ================================
                       HEADER SIDEBAR
                    ================================= */

                    .admin-sidebar-header {
                        min-height: 80px;

                        padding: 20px;

                        display: flex;
                        align-items: center;

                        border-bottom:
                            1px solid
                            rgba(255, 255, 255, 0.12);

                        overflow: hidden;
                    }


                    .admin-sidebar-brand {
                        display: flex;
                        align-items: center;

                        min-width: 0;

                        white-space: nowrap;
                    }


                    .admin-sidebar-brand-icon {
                        flex-shrink: 0;
                    }


                    .admin-sidebar-brand-content {
                        overflow: hidden;

                        transition:
                            opacity 0.2s ease,
                            width 0.3s ease;
                    }


                    .admin-sidebar.collapsed
                    .admin-sidebar-brand-content {
                        opacity: 0;
                        width: 0;
                    }


                    /* ================================
                       NAVIGATION
                    ================================= */

                    .admin-sidebar-nav {
                        flex: 1;

                        padding: 16px;

                        overflow-y: auto;
                        overflow-x: hidden;
                    }


                    .admin-nav-link {
                        min-height: 44px;

                        display: flex;
                        align-items: center;

                        gap: 10px;

                        padding: 10px 12px;

                        margin-bottom: 5px;

                        border-radius: 7px;

                        text-decoration: none;

                        white-space: nowrap;

                        overflow: hidden;

                        transition:
                            background-color 0.2s ease,
                            color 0.2s ease;
                    }


                    .admin-nav-link i {
                        min-width: 20px;

                        text-align: center;

                        font-size: 1.05rem;
                    }


                    .admin-nav-link span {
                        overflow: hidden;

                        transition:
                            opacity 0.2s ease,
                            width 0.3s ease;
                    }


                    .admin-sidebar.collapsed
                    .admin-nav-link span {
                        opacity: 0;
                        width: 0;
                    }


                    /* ================================
                       FOOTER SIDEBAR
                    ================================= */

                    .admin-sidebar-footer {
                        padding: 16px;

                        border-top:
                            1px solid
                            rgba(255, 255, 255, 0.12);
                    }


                    .admin-sidebar-footer .btn {
                        white-space: nowrap;

                        overflow: hidden;
                    }


                    .admin-sidebar.collapsed
                    .admin-sidebar-footer span {
                        display: none;
                    }


                    /* ================================
                       CONTENU PRINCIPAL
                    ================================= */

                    .admin-main {
                        flex: 1;

                        min-width: 0;

                        min-height: 100vh;

                        overflow-x: hidden;

                        position: relative;
                    }


                    .admin-main-content {
                        padding: 24px;

                        width: 100%;

                        max-width: 1900px;

                        margin: 0 auto;
                    }


                    /* ================================
                       BOUTON TOGGLE
                    ================================= */

                    .admin-toggle {
                        position: fixed;

                        top: 18px;
                        left: 275px;

                        width: 42px;
                        height: 42px;

                        border: none;

                        border-radius: 8px;

                        background-color: ${colors.darkGreen};

                        color: white;

                        display: flex;
                        align-items: center;
                        justify-content: center;

                        cursor: pointer;

                        z-index: 1100;

                        box-shadow:
                            0 3px 10px
                            rgba(0, 0, 0, 0.15);

                        transition:
                            left 0.3s ease,
                            background-color 0.2s ease;
                    }


                    .admin-toggle:hover {
                        background-color: ${colors.orange};
                    }


                    .admin-toggle.collapsed {
                        left: 90px;
                    }


                    /* ================================
                       OVERLAY MOBILE
                    ================================= */

                    .admin-overlay {
                        display: none;

                        position: fixed;

                        inset: 0;

                        background:
                            rgba(0, 0, 0, 0.45);

                        z-index: 1040;
                    }


                    /* =================================================
                       TABLETTES ET MOBILES
                    ================================================== */

                    @media (max-width: 991.98px) {

                        .admin-sidebar {
                            position: fixed;

                            left: 0;
                            top: 0;
                            bottom: 0;

                            width: 270px;
                            min-width: 270px;

                            transform:
                                translateX(-100%);

                            z-index: 1050;
                        }


                        .admin-sidebar.mobile-open {
                            transform:
                                translateX(0);
                        }


                        /* Sur mobile on garde toujours
                           les textes visibles */
                        .admin-sidebar.collapsed
                        .admin-sidebar-brand-content {
                            opacity: 1;
                            width: auto;
                        }


                        .admin-sidebar.collapsed
                        .admin-nav-link span {
                            opacity: 1;
                            width: auto;
                        }


                        .admin-sidebar.collapsed
                        .admin-sidebar-footer span {
                            display: inline;
                        }


                        .admin-toggle,
                        .admin-toggle.collapsed {
                            position: fixed;

                            left: 15px;
                            top: 15px;

                            width: 42px;
                            height: 42px;

                            z-index: 1101;
                        }


                        .admin-sidebar.mobile-open
                        ~ .admin-overlay {
                            display: block;
                        }


                        .admin-overlay.show {
                            display: block;
                        }


                        .admin-main-content {
                            padding: 70px 15px 20px;
                        }
                    }


                    /* =================================================
                       PETITS SMARTPHONES
                    ================================================== */

                    @media (max-width: 575.98px) {

                        .admin-sidebar {
                            width: 85%;
                            min-width: 85%;

                            max-width: 300px;
                        }


                        .admin-main-content {
                            padding:
                                70px 10px 15px;
                        }


                        .admin-toggle {
                            width: 40px;
                            height: 40px;
                        }
                    }


                    /* =================================================
                       GRANDS ÉCRANS
                    ================================================== */

                    @media (min-width: 1600px) {

                        .admin-sidebar {
                            width: 280px;
                            min-width: 280px;
                        }


                        .admin-toggle {
                            left: 295px;
                        }


                        .admin-toggle.collapsed {
                            left: 90px;
                        }


                        .admin-main-content {
                            padding: 30px 40px;
                        }
                    }


                    /* =================================================
                       ÉCRANS 2K / 4K
                    ================================================== */

                    @media (min-width: 2000px) {

                        .admin-sidebar {
                            width: 300px;
                            min-width: 300px;
                        }


                        .admin-toggle {
                            left: 315px;
                        }


                        .admin-main-content {
                            max-width: 2000px;

                            padding: 40px;
                        }
                    }

                `}
            </style>


            {/* =====================================================
                LAYOUT
            ====================================================== */}

            <div className="admin-layout">

                {/* =================================================
                    SIDEBAR
                ================================================== */}

                <aside
                    className={`
                        admin-sidebar
                        ${sidebarOpen ? 'mobile-open' : ''}
                        ${!sidebarOpen ? 'collapsed' : ''}
                    `}
                >

                    {/* HEADER */}

                    <div className="admin-sidebar-header">

                        <div className="admin-sidebar-brand">

                            <i
                                className="bi bi-shield-lock fs-4 admin-sidebar-brand-icon"
                                style={{
                                    color: colors.orange,
                                }}
                            />

                            <div className="admin-sidebar-brand-content ms-2">

                                <h5 className="mb-0 fw-bold">
                                    DjagoYelen Admin
                                </h5>

                                <small className="text-white-50">
                                    {adminUser?.name ||
                                        'Administrateur'}
                                </small>

                            </div>

                        </div>

                    </div>


                    {/* NAVIGATION */}

                    <nav className="admin-sidebar-nav">

                        {links.map((link) => {

                            const active =
                                location.pathname === link.path;

                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={handleNavigation}
                                    className={`
                                        admin-nav-link
                                        ${
                                            active
                                                ? 'bg-white text-dark fw-semibold'
                                                : 'text-white-50'
                                        }
                                    `}
                                >

                                    <i
                                        className={`bi bi-${link.icon}`}
                                    />

                                    <span>
                                        {link.label}
                                    </span>

                                </Link>
                            );
                        })}

                    </nav>


                    {/* FOOTER */}

                    <div className="admin-sidebar-footer">

                        <Link
                            to="/dashboard"
                            className="btn btn-sm btn-outline-light w-100 mb-2"
                            onClick={() => {

                                const userToken =
                                    localStorage.getItem(
                                        'token'
                                    );

                                if (!userToken) {

                                    localStorage.setItem(
                                        'token',
                                        localStorage.getItem(
                                            'admin_token'
                                        )
                                    );

                                    localStorage.setItem(
                                        'user',
                                        localStorage.getItem(
                                            'admin_user'
                                        )
                                    );
                                }

                                handleNavigation();
                            }}
                        >

                            <i className="bi bi-box-arrow-up-right me-1" />

                            <span>
                                App utilisateur
                            </span>

                        </Link>


                        <button
                            type="button"
                            className="btn btn-sm w-100 text-white"
                            style={{
                                backgroundColor:
                                    colors.orange,
                            }}
                            onClick={handleLogout}
                        >

                            <i className="bi bi-box-arrow-right me-1" />

                            <span>
                                Déconnexion
                            </span>

                        </button>

                    </div>

                </aside>


                {/* =================================================
                    OVERLAY MOBILE
                ================================================== */}

                {sidebarOpen && (
                    <div
                        className="admin-overlay show"
                        onClick={() =>
                            setSidebarOpen(false)
                        }
                    />
                )}


                {/* =================================================
                    BOUTON TOGGLE
                ================================================== */}

                <button
                    type="button"
                    className={`
                        admin-toggle
                        ${!sidebarOpen ? 'collapsed' : ''}
                    `}
                    onClick={() =>
                        setSidebarOpen(!sidebarOpen)
                    }
                    aria-label={
                        sidebarOpen
                            ? 'Fermer le menu'
                            : 'Ouvrir le menu'
                    }
                >

                    <i
                        className={`bi ${
                            sidebarOpen
                                ? 'bi-x-lg'
                                : 'bi-list'
                        }`}
                    />

                </button>


                {/* =================================================
                    CONTENU
                ================================================== */}

                <main className="admin-main">

                    <div className="admin-main-content">

                        <Outlet />

                    </div>

                </main>

            </div>
        </>
    );
};

export default AdminLayout;