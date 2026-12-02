import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import React, { useState, Suspense, useEffect } from 'react';
import { supabase } from './utils/supabase';

function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [pathname]);
    return null;
}
import { useAuth } from './hooks/context/AuthContext';
import type { User } from './hooks/context/AuthContext';

const GameHubModule = () => import('./components/student/GameHub');
const GameHubButton = React.lazy(() => GameHubModule().then(m => ({ default: m.GameHubInline })));
const GameHub = React.lazy(GameHubModule);

import Login from './pages/Login';
import Register from './pages/Register';
import OutletList from './pages/student/OutletList';

const VerifyEmail = React.lazy(() => import('./pages/VerifyEmail'));
const OutletMenu = React.lazy(() => import('./pages/student/OutletMenu'));
const Cart = React.lazy(() => import('./pages/student/Cart'));
const OrderLiveStatus = React.lazy(() => import('./pages/student/OrderLiveStatus'));
const OrderHistory = React.lazy(() => import('./pages/student/OrderHistory'));
const Leaderboard = React.lazy(() => import('./pages/student/Leaderboard'));
const RestaurantsPage = React.lazy(() => import('./pages/student/RestaurantsPage'));
const Landing = React.lazy(() => import('./pages/public/Landing'));

const OwnerDashboard = React.lazy(() => import('./pages/owner/OwnerDashboard'));
const MenuManagement = React.lazy(() => import('./pages/owner/MenuManagement'));
const OwnerAnalytics = React.lazy(() => import('./pages/owner/OwnerAnalytics'));
const OwnerOrderHistory = React.lazy(() => import('./pages/owner/OwnerOrderHistory'));
const KitchenDisplay = React.lazy(() => import('./pages/owner/KitchenDisplay'));

const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));

import { FiLogOut, FiUser, FiZap, FiShoppingBag, FiShoppingCart, FiServer, FiAward, FiCompass } from 'react-icons/fi';
import { useCart } from './hooks/context/CartContext';
import { useToast } from './hooks/context/ToastContext';
import api from './services/api';
import confetti from 'canvas-confetti';
import ProfileModal from './components/common/ProfileModal';
const ForgotPassword = React.lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('./pages/ResetPassword'));
const HelpFAQ = React.lazy(() => import('./pages/public/HelpFAQ'));
const ContactUs = React.lazy(() => import('./pages/public/ContactUs'));
const PrivacyPolicy = React.lazy(() => import('./pages/public/PrivacyPolicy'));
const TermsOfService = React.lazy(() => import('./pages/public/TermsOfService'));
const SecretPage = React.lazy(() => import('./pages/public/SecretPage'));
const BadgeHints = React.lazy(() => import('./pages/public/BadgeHints'));
const CommandPalette = React.lazy(() => import('./components/common/CommandPalette'));

import { useSocket } from './hooks/useSocket';

const Scene = React.lazy(() => import('./canvas/Scene').then(module => ({ default: module.Scene })));

const SceneComponent = React.memo(() => (
    <div className="canvas-container fixed inset-0 w-full h-full -z-10 pointer-events-none transition-opacity duration-1000">
        <React.Suspense fallback={null}>
            <Scene />
        </React.Suspense>
    </div>
));

const AuthCallback = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const { showToast } = useToast();

    useEffect(() => {
        let isMounted = true;
        const handleCallback = async () => {
            try {
                // Give Supabase a moment to parse the URL hash/fragment on mobile
                await new Promise(resolve => setTimeout(resolve, 500));
                
                if (!isMounted) return;

                const { data, error } = await supabase.auth.getSession();
                
                if (error) {
                    console.error('Supabase Session Error:', error);
                    showToast('Login failed: ' + error.message, 'error');
                    navigate('/login');
                    return;
                }

                if (data.session) {
                    console.log('Syncing Google session with backend...');
                    const response = await api.post('/auth/google', {
                        token: data.session.access_token
                    });
                    
                    const { user, token } = response.data;
                    login(user, token);
                    showToast('Logged in with Google!', 'success');
                    navigate('/');
                } else {
                    // Manual Hash Parser Fallback 
                    const hash = window.location.hash || window.location.search;
                    console.log('AuthCallback - No session found, checking URL hash/search:', !!hash);
                    
                    if (hash && (hash.includes('access_token=') || hash.includes('code='))) {
                        const cleanHash = hash.startsWith('#') || hash.startsWith('?') ? hash.substring(1) : hash;
                        const params = new URLSearchParams(cleanHash);
                        const accessToken = params.get('access_token') || params.get('code');
                        
                        if (accessToken) {
                            console.log('Detected token in URL, syncing...');
                            const response = await api.post('/auth/google', {
                                token: accessToken
                            });
                            const { user, token } = response.data;
                            login(user, token);
                            showToast('Logged in with Google!', 'success');
                            navigate('/');
                            return;
                        }
                    }
                    
                    console.warn('No session or token found after delay');
                    navigate('/login');
                }
            } catch (err: any) {
                console.error('Backend Sync Error:', err);
                showToast(err.response?.data?.error || 'Failed to sync with account', 'error');
                navigate('/login');
            }
        };

        handleCallback();
        return () => { isMounted = false; };
    }, [login, navigate, showToast]);

    return <FullScreenLoader />;
};

const Header = React.memo(() => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const { items } = useCart();
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <header
            className="fixed top-4 md:top-6 left-1/2 -translate-x-1/2 z-[60] w-[96%] max-w-5xl px-3 sm:px-4 py-2 sm:py-2.5 bg-black text-white border-2 border-black rounded-full transition-all duration-300 flex items-center justify-between gap-2 md:gap-6"
            style={{ boxShadow: '0 8px 28px rgba(0, 0, 0, 0.35)' }}
        >
            <Link
                to="/"
                className="flex items-center gap-0.5 px-2.5 sm:px-3.5 py-1.5 rounded-full flex-shrink-0 select-none bg-[#141414] border border-[#333333] hover:border-[#FF4D00] transition-colors"
                style={{
                    fontFamily: "'Archivo Black', sans-serif",
                    fontSize: '0.85rem',
                    letterSpacing: '-0.03em',
                }}
            >
                <span className="text-[#FF4D00]">ACE-D-</span>
                <span className="text-white">COMIDA</span>
            </Link>

            {user?.role === 'STUDENT' && (
                <div className="flex items-center gap-1 sm:gap-2 md:gap-2.5 flex-1 justify-center min-w-0 font-mono-label">
                    <Link
                        to="/"
                        className={`nav-icon-btn !p-2 sm:!p-2.5 ${isActive('/') ? '!bg-[#FF4D00] !border-[#FF4D00] !text-black' : ''}`}
                        title="Board"
                    >
                        <FiServer className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Link>
                    <Link
                        to="/restaurants"
                        className={`nav-icon-btn !p-2 sm:!p-2.5 ${isActive('/restaurants') ? '!bg-[#FF4D00] !border-[#FF4D00] !text-black' : ''}`}
                        title="Explore"
                    >
                        <FiCompass className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Link>
                    <Link
                        to="/orders/history"
                        className={`nav-icon-btn !p-2 sm:!p-2.5 ${isActive('/orders/history') ? '!bg-[#FF4D00] !border-[#FF4D00] !text-black' : ''}`}
                        title="History"
                    >
                        <FiShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Link>
                    <Link
                        to="/leaderboard"
                        className={`nav-icon-btn !p-2 sm:!p-2.5 ${isActive('/leaderboard') ? '!bg-[#FF4D00] !border-[#FF4D00] !text-black' : '!text-[#FF4D00]'}`}
                        title="Elite"
                    >
                        <FiAward className="w-4 h-4 sm:w-5 sm:h-5" />
                        <div className="absolute top-0 right-0 w-2 h-2 bg-[#FF4D00] rounded-full border border-black animate-pulse-subtle"></div>
                    </Link>
                    <Link
                        to="/cart"
                        className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm mx-1 relative transition-transform hover:scale-105 flex-shrink-0 border ${
                            isActive('/cart')
                                ? 'bg-white text-black border-white'
                                : 'bg-[#FF4D00] text-white border-[#FF4D00] hover:bg-white hover:text-black'
                        }`}
                    >
                        <FiShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="hidden sm:inline uppercase tracking-widest text-[10px] sm:text-xs font-mono-label">Cart</span>
                        {items.length > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-black border-2 border-[#FF4D00] text-white text-[9px] sm:text-[10px] font-black flex items-center justify-center rounded-full">
                                {items.length}
                            </span>
                        )}
                    </Link>
                    <Suspense fallback={null}>
                        <GameHubButton />
                    </Suspense>
                </div>
            )}

            <div className="flex items-center gap-1 sm:gap-1.5 bg-[#141414] p-1 sm:p-1.5 rounded-full border border-[#333333] flex-shrink-0 font-mono-label">
                {user ? (
                    <div className="flex items-center gap-1">
                        <button 
                            onClick={(e) => {
                                if (e.detail === 2) {
                                    setIsProfileOpen(false);
                                    window.location.href = '/hints';
                                } else {
                                    setIsProfileOpen(true);
                                }
                            }} 
                            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden bg-[#FF4D00]/20 border-2 border-[#FF4D00] flex items-center justify-center transition-transform hover:scale-105"
                            title="Double click for intel"
                        >
                            {user?.profilePic ? (
                                <img src={user.profilePic} alt={user?.name || ''} className="w-full h-full object-cover" loading="lazy" decoding="async" />
                            ) : (
                                <FiUser className="text-[#FF4D00] w-4 h-4" />
                            )}
                        </button>
                        <button onClick={handleLogout} className="p-2 sm:p-2.5 text-white hover:text-[#FF4D00] rounded-full bg-[#1F1E1C] hover:bg-white/10 transition-colors" title="Exit">
                            <FiLogOut className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <Link to="/login" className="px-3 sm:px-5 py-1.5 sm:py-2 bg-[#FF4D00] text-white hover:bg-white hover:text-black rounded-full font-bold text-xs sm:text-sm uppercase tracking-widest transition-colors">Join</Link>
                )}
            </div>
            
            <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
        </header>
    );
});

import InstallPrompt from './components/InstallPrompt';
import OfflineBanner from './components/common/OfflineBanner';

const Layout = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAuth();
    useSocket(); // Initialize real-time listeners

    const secretClicks = React.useRef(0);

    const handleSecretClick = React.useCallback(() => {
        secretClicks.current += 1;
        if (secretClicks.current >= 2) {
            window.location.href = '/secret';
            secretClicks.current = 0; // reset just in case
        }
    }, []);

    const [claimingArcade, setClaimingArcade] = React.useState(false);
    const { showToast } = useToast();
    const { updateUser } = useAuth();
    
    const handleArcadeClick = React.useCallback(async () => {
        if (!user || user.role !== 'STUDENT' || user.hasArcadeBadge || claimingArcade) return;
        setClaimingArcade(true);
        try {
            await api.post('/users/badge', { type: 'arcade' });
            const end = Date.now() + 2000;
            const colors = ['#ff007f', '#00e5ff', '#ffeb3b', '#cc00ff'];
            (function frame() {
                confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0, y: 0.8 }, colors: colors });
                confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1, y: 0.8 }, colors: colors });
                if (Date.now() < end) requestAnimationFrame(frame);
            }());
            if (updateUser) updateUser({ ...user, hasArcadeBadge: true });
            if (showToast) showToast('🕹️ Arcade King Badge Unlocked! (+40 XP)', 'success');
        } catch (err) {
            console.error(err);
        } finally {
            setClaimingArcade(false);
        }
    }, [user, claimingArcade, showToast, updateUser]);

    return (
        <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col font-sans selection:bg-brand-500/30 selection:text-brand-700">
            <Header />



            <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 md:px-12 pb-16 pt-24 sm:pt-28 md:pt-32 relative z-0 isolation-auto transition-all duration-150">
                {children}
            </main>

            <InstallPrompt />

            {user?.role === 'STUDENT' && (
                <React.Suspense fallback={null}>
                    <GameHub />
                    <CommandPalette />
                </React.Suspense>
            )}

            <footer className="py-10 md:py-12 bg-black text-white border-t-[6px] md:border-t-[8px] border-[#FF4D00] relative z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-10 md:mb-12">
                        <div className="sm:col-span-2">
                            <div className="flex items-center space-x-3 mb-5 md:mb-8">
                                <div className="w-10 h-10 md:w-12 md:h-12 bg-[#FF4D00] border-2 border-white flex items-center justify-center text-white font-black text-xl md:text-2xl">A</div>
                                <span className="text-2xl md:text-3xl font-heading text-white tracking-tighter">ACE-D-COMIDA</span>
                            </div>
                            <p className="text-base md:text-lg text-white/75 font-medium leading-relaxed max-w-md">
                                We believe campus dining should be smooth. Skip the queues, grab your meal, and get back to what matters.
                            </p>
                        </div>

                        <div>
                            <h4 className="text-[11px] font-mono-label font-bold text-[#FF4D00] uppercase tracking-widest mb-5 md:mb-8">Navigate</h4>
                            <ul className="space-y-3 md:space-y-4 text-sm md:text-base text-white font-mono-label font-bold">
                                {(!user || user?.role === 'STUDENT') && (
                                    <>
                                        <li><Link to="/" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">Daily Feed</Link></li>
                                        <li><Link to="/orders/history" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">History</Link></li>
                                        <li><Link to="/leaderboard" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">ELITE Board</Link></li>
                                    </>
                                )}
                                {user?.role === 'SHOP_OWNER' && (
                                    <>
                                        <li><Link to="/owner/dashboard" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">Dashboard</Link></li>
                                        <li><Link to="/owner/kitchen" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">Kitchen View</Link></li>
                                        <li><Link to="/owner/orders/history" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">Order History</Link></li>
                                    </>
                                )}
                                {user?.role === 'ADMIN' && (
                                    <>
                                        <li><Link to="/admin/dashboard" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">Admin Console</Link></li>
                                    </>
                                )}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-[11px] font-mono-label font-bold text-[#FF4D00] uppercase tracking-widest mb-5 md:mb-8">Support</h4>
                            <ul className="space-y-3 md:space-y-4 text-sm md:text-base text-white font-mono-label font-bold">
                                <li><Link to="/help" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">Get Help</Link></li>
                                <li><Link to="/contact" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">Talk to us</Link></li>
                                <li><Link to="/privacy" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">Privacy</Link></li>
                                <li><Link to="/terms" className="inline-block hover:text-[#FF4D00] hover:translate-x-2 transition-all duration-150">Rules of Play</Link></li>
                            </ul>
                        </div>
                    </div>

                    <div className="relative pt-8 md:pt-10 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-4 md:gap-6">
                        <p className="text-xs sm:text-sm font-mono-label font-bold text-white/70 tracking-tight">&copy; {new Date().getFullYear()} ACE-D-COMIDA. <span className="cursor-pointer hover:text-[#FF4D00] transition-colors duration-300" onClick={handleArcadeClick}>All rights to your appetite.</span></p>
                        <div 
                            className="flex items-center space-x-3 bg-[#141414] px-4 py-2 sm:px-5 sm:py-2.5 border border-white/25 cursor-pointer hover:border-[#00ff46] hover:bg-[#00ff46]/10 transition-all group select-none"
                            onClick={handleSecretClick}
                            title="System status"
                        >
                            <span className="w-2 h-2 bg-[#FF4D00] rounded-full animate-pulse group-hover:bg-[#00ff46] group-hover:shadow-[0_0_10px_#00ff46] transition-all"></span>
                            <p className="text-[10px] font-mono-label font-bold text-white/80 uppercase tracking-widest leading-none group-hover:text-[#00ff46] transition-colors">Kitchens are Live</p>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
    const { user, isAuthenticated, isLoading } = useAuth();

    if (isLoading) return (
        <div className="h-screen bg-[var(--bg-body)] flex flex-col items-center justify-center space-y-4 z-[100]">
            <div className="w-16 h-16 bg-brand-500 rounded-2xl flex items-center justify-center shadow-lg">
                <FiZap className="text-white w-8 h-8" />
            </div>
            <div className="flex flex-col items-center">
                <p className="text-lg font-bold text-[var(--text-primary)] mb-1">Verifying Credentials</p>
                <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-pulse"></div>
                    <div className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                    <div className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-pulse [animation-delay:0.4s]"></div>
                </div>
            </div>
        </div>
    );

    if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" replace />;

    return <>{children}</>;
};

const FullScreenLoader = () => (
    <div className="h-screen bg-[var(--bg-body)] flex flex-col items-center justify-center space-y-5 z-[100] transition-none animate-none">
        <div className="w-16 h-16 bg-brand-500 rounded-2xl flex items-center justify-center shadow-lg animate-pulse">
            <FiZap className="text-white w-8 h-8" />
        </div>
        <div className="flex flex-col items-center">
            <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-1">ACE-D-COMIDA</p>
            <p className="text-sm text-[var(--text-muted)] font-medium">Initialising secure session...</p>
        </div>
    </div>
);

const useCyberAudioLogic = (user: User | null, updateUser: (u: User) => void, showToast: (m: string, s: 'success' | 'error' | 'info') => void) => {
    const isAwarding = React.useRef(false);

    // BUG-008 FIX: Store the audio engine state in refs so it survives across
    // effect re-runs. When [user] changes and the effect re-runs, the cleanup
    // function will tear down the existing interval/AudioContext before a new
    // MutationObserver is attached — preventing stacked audio chains and GainNode leaks.
    const audioCtxRef = React.useRef<AudioContext | null>(null);
    const masterGainRef = React.useRef<GainNode | null>(null);
    const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
    const isPlayingRef = React.useRef(false);

    useEffect(() => {
        const playCyberpunkTheme = () => {
            if (isPlayingRef.current) return;
            isPlayingRef.current = true;

            try {
                audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
                masterGainRef.current = audioCtxRef.current.createGain();
                masterGainRef.current.gain.value = 0.15;
                masterGainRef.current.connect(audioCtxRef.current.destination);

                // Arpeggio notes: E2, B2, E3, G3
                const baseFreqs = [82.41, 123.47, 164.81, 196.00];
                let step = 0;

                intervalRef.current = setInterval(() => {
                    const ctx = audioCtxRef.current;
                    const gain = masterGainRef.current;
                    if (!ctx || !gain) return;

                    const osc = ctx.createOscillator();
                    osc.type = 'sawtooth';

                    const octaveMult = (step % 8 === 7) ? 2 : 1;
                    const detune = 1 + (Math.random() * 0.01 - 0.005);
                    const freq = baseFreqs[step % baseFreqs.length] * octaveMult * detune;

                    osc.frequency.setValueAtTime(freq, ctx.currentTime);

                    const env = ctx.createGain();
                    env.connect(gain);
                    osc.connect(env);

                    env.gain.setValueAtTime(0, ctx.currentTime);
                    env.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 0.02);
                    env.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

                    osc.start(ctx.currentTime);
                    osc.stop(ctx.currentTime + 0.15);
                    step++;
                }, 140);
            } catch (err) {
                console.warn('AudioContext not supported or blocked', err);
            }
        };

        const stopCyberpunkTheme = () => {
            // Immediately clear the interval so no new oscillators are scheduled
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            isPlayingRef.current = false;

            if (masterGainRef.current && audioCtxRef.current) {
                masterGainRef.current.gain.exponentialRampToValueAtTime(
                    0.01,
                    audioCtxRef.current.currentTime + 0.5
                );
            }
            if (audioCtxRef.current) {
                const ctxToClose = audioCtxRef.current;
                audioCtxRef.current = null;
                masterGainRef.current = null;
                setTimeout(() => {
                    ctxToClose.close().catch(() => {});
                }, 500);
            }
        };

        const handleHackerBadge = async () => {
            if (!user || user.role !== 'STUDENT' || user.hasHackerBadge || isAwarding.current) return;
            isAwarding.current = true;
            try {
                await api.post('/users/badge', { type: 'hacker' });
                // Visual Celebration
                const end = Date.now() + 1500;
                const colors = ['#00ff46', '#00e5ff', '#3b82f6'];
                (function frame() {
                    confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.8 }, colors: colors });
                    confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.8 }, colors: colors });
                    if (Date.now() < end) requestAnimationFrame(frame);
                }());

                updateUser({ ...user, hasHackerBadge: true });
                showToast('💻 The Hacker Badge Unlocked! System Decrypted (+75 XP)', 'success');
            } catch (err) {
                console.error('Failed to grant Hacker badge:', err);
            } finally {
                isAwarding.current = false;
            }
        };

        const checkClass = () => {
            if (document.body.classList.contains('unlocked')) {
                playCyberpunkTheme();
                handleHackerBadge();
            } else {
                stopCyberpunkTheme();
            }
        };

        checkClass();
        const observer = new MutationObserver(checkClass);
        observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

        return () => {
            observer.disconnect();
            stopCyberpunkTheme();
        };
    }, [user, updateUser, showToast]);
};

function App() {
    const { user, isAuthenticated, isLoading, logout, updateUser } = useAuth();
    const { showToast } = useToast();
    useCyberAudioLogic(user, updateUser, showToast); // Check for unlocked terminal class on mount

    if (isLoading) {
        return <FullScreenLoader />;
    }

    return (
        <div className="html-overlay min-h-screen flex flex-col">
            <SceneComponent />
            <OfflineBanner />
            <Router>
                <ScrollToTop />
                <React.Suspense fallback={<FullScreenLoader />}>
                        <Routes>
                                <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
                            <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <Register />} />
                            <Route path="/auth/callback" element={<AuthCallback />} />
                            <Route path="/verify-email" element={<VerifyEmail />} />
                            <Route path="/forgot-password" element={<ForgotPassword />} />
                            <Route path="/change-password" element={
                                <ProtectedRoute>
                                    <Layout><ResetPassword /></Layout>
                                </ProtectedRoute>
                            } />

                            <Route path="/help" element={<Layout><HelpFAQ /></Layout>} />
                            <Route path="/contact" element={<Layout><ContactUs /></Layout>} />
                            <Route path="/privacy" element={<Layout><PrivacyPolicy /></Layout>} />
                            <Route path="/terms" element={<Layout><TermsOfService /></Layout>} />
                            <Route path="/secret" element={<SecretPage />} />
                            <Route path="/hints" element={<Layout><BadgeHints /></Layout>} />


                            <Route path="/" element={
                                isAuthenticated ? (
                                    <Layout>
                                        {user?.role === 'STUDENT' ? <OutletList /> :
                                            user?.role === 'SHOP_OWNER' ? <Navigate to="/owner/dashboard" replace /> :
                                                <Navigate to="/admin/dashboard" replace />}
                                    </Layout>
                                ) : (
                                    <Landing />
                                )
                            } />

                            <Route path="/restaurants" element={
                                <ProtectedRoute allowedRoles={['STUDENT']}>
                                    <Layout><RestaurantsPage /></Layout>
                                </ProtectedRoute>
                            } />
                            <Route path="/outlets/:outletId/menu" element={
                                <ProtectedRoute allowedRoles={['STUDENT']}>
                                    <Layout><OutletMenu /></Layout>
                                </ProtectedRoute>
                            } />
                            <Route path="/cart" element={
                                <ProtectedRoute allowedRoles={['STUDENT']}>
                                    <Layout><Cart /></Layout>
                                </ProtectedRoute>
                            } />
                            <Route path="/orders/history" element={
                                <ProtectedRoute allowedRoles={['STUDENT']}>
                                    <Layout><OrderHistory /></Layout>
                                </ProtectedRoute>
                            } />
                            <Route path="/orders/:orderId/status" element={
                                <ProtectedRoute allowedRoles={['STUDENT']}>
                                    <Layout><OrderLiveStatus /></Layout>
                                </ProtectedRoute>
                            } />
                            <Route path="/leaderboard" element={
                                <ProtectedRoute allowedRoles={['STUDENT']}>
                                    <Layout><Leaderboard /></Layout>
                                </ProtectedRoute>
                            } />


                            <Route path="/owner/dashboard" element={
                                <ProtectedRoute allowedRoles={['SHOP_OWNER']}>
                                    <Layout><OwnerDashboard /></Layout>
                                </ProtectedRoute>
                            } />
                            <Route path="/owner/menu/:outletId" element={
                                <ProtectedRoute allowedRoles={['SHOP_OWNER']}>
                                    <Layout><MenuManagement /></Layout>
                                </ProtectedRoute>
                            } />
                            <Route path="/owner/analytics/:outletId" element={
                                <ProtectedRoute allowedRoles={['SHOP_OWNER']}>
                                    <Layout><OwnerAnalytics /></Layout>
                                </ProtectedRoute>
                            } />
                            <Route path="/owner/orders/history" element={
                                <ProtectedRoute allowedRoles={['SHOP_OWNER']}>
                                    <Layout><OwnerOrderHistory /></Layout>
                                </ProtectedRoute>
                            } />
                            <Route path="/owner/kitchen" element={
                                <ProtectedRoute allowedRoles={['SHOP_OWNER']}>
                                    <Layout><KitchenDisplay /></Layout>
                                </ProtectedRoute>
                            } />

                            <Route path="/admin/dashboard" element={
                                <ProtectedRoute allowedRoles={['ADMIN']}>
                                    <Layout><AdminDashboard /></Layout>
                                </ProtectedRoute>
                            } />

                            <Route path="/unauthorized" element={
                                <div className="min-h-[70vh] flex flex-col items-center justify-center animate-none px-6">
                                    <div className="w-40 h-40 bg-red-50 rounded-[4rem] flex items-center justify-center mb-10 border-4 border-red-100 shadow-xl">
                                        <FiLogOut className="w-20 h-20 text-red-400" />
                                    </div>
                                    <h2 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight mb-3">Access Denied</h2>
                                    <p className="text-[var(--text-muted)] text-base text-center max-w-md leading-relaxed">Your account doesn't have permission to access this section.</p>
                                    <div className="flex space-x-4 mt-8">
                                        <button 
                                            onClick={() => window.location.href = '/'} 
                                            className="btn-primary px-8 py-3"
                                        >
                                            Take Me Home
                                        </button>
                                        <button 
                                            onClick={() => { logout(); window.location.href = '/login'; }} 
                                            className="btn-secondary px-8 py-3 text-red-500 border-red-200 dark:border-red-500/20"
                                        >
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            } />

                    </Routes>
                </React.Suspense>
            </Router>
        </div>
    );
}

export default App;
