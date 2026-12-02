import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Landing = () => {
    const navigate = useNavigate();

    return (
        <div className="relative min-h-screen w-full bg-[#0A0A0A] text-white font-sans selection:bg-[#FF4D00]/30 selection:text-[#FF4D00] overflow-hidden">
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-0 bg-radial-[circle_at_center] from-transparent via-transparent to-[#0A0A0A] opacity-90 z-10" />
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    className="w-full h-full object-cover brightness-[0.4] saturate-[1.1] scale-105"
                >
                    <source src="/hero-bg-compressed.mp4" type="video/mp4" />
                </video>
            </div>

            <nav className="fixed top-0 w-full px-4 sm:px-[5%] py-4 sm:py-6 flex justify-between items-center z-50">
                <Link to="/" className="text-lg sm:text-2xl font-heading tracking-tighter flex-shrink-0 text-white">
                    ACE-D-<span className="text-[#FF4D00]">COMIDA</span>
                </Link>

                <div className="flex items-center gap-2 sm:gap-4 md:gap-6 bg-black px-3 sm:px-5 md:px-6 py-2 rounded-full border-2 border-white/20 font-mono-label">
                    <Link
                        to="/login"
                        className="text-xs sm:text-sm font-bold text-white/80 hover:text-[#FF4D00] transition-colors whitespace-nowrap uppercase"
                    >
                        Sign In
                    </Link>
                    <Link
                        to="/register"
                        className="text-xs sm:text-sm font-bold text-white/80 hover:text-[#FF4D00] transition-colors hidden xs:block sm:block uppercase"
                    >
                        Join
                    </Link>
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-[#FF4D00] text-white border border-[#FF4D00] px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold hover:bg-white hover:text-black hover:border-white hover:scale-105 transition-all whitespace-nowrap uppercase"
                    >
                        Order Now
                    </button>
                </div>
            </nav>

            <main className="relative z-20 h-screen flex flex-col justify-center items-center text-center px-4 sm:px-[5%] pointer-events-none">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col items-center w-full"
                >
                    <h1
                        className="font-heading tracking-[-0.04em] leading-[0.85] select-none text-transparent bg-clip-text bg-gradient-to-b from-white/80 to-white/20 w-full uppercase"
                        style={{
                            WebkitTextStroke: '1px rgba(255,255,255,0.6)',
                            textShadow: '0 0 40px rgba(255,77,0,0.25)',
                            fontSize: 'clamp(2.4rem, 13vw, 8.5rem)',
                        }}
                    >
                        ACE-D-
                        <br className="block sm:hidden" />
                        <span className="text-[#FF4D00] sm:text-transparent sm:bg-clip-text sm:bg-gradient-to-b sm:from-[#FF4D00] sm:to-white/40"
                            style={{
                                WebkitTextStroke: '1px rgba(255,77,0,0.7)',
                            }}
                        >COMIDA</span>
                    </h1>

                    <p className="mt-4 sm:mt-6 text-xs sm:text-sm md:text-base text-white/75 font-mono-label uppercase tracking-widest max-w-xs sm:max-w-md">
                        Skip the queue. Order ahead. Eat smarter.
                    </p>
                </motion.div>
            </main>

            <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1, duration: 0.8 }}
                className="fixed top-32 left-[5%] z-30 bg-black/85 border-2 border-white/80 p-4 w-48 hidden md:block shadow-[4px_4px_0_#FF4D00]"
            >
                <h4 className="text-[10px] font-mono-label uppercase tracking-[0.2em] text-[#FF4D00] font-bold mb-1">Live Queue</h4>
                <p className="font-heading text-lg text-white">128 Orders</p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2, duration: 0.8 }}
                className="fixed bottom-32 left-[5%] z-30 bg-black/85 border-2 border-white/80 p-4 w-56 hidden md:block shadow-[4px_4px_0_#FF4D00]"
            >
                <h4 className="text-[10px] font-mono-label uppercase tracking-[0.2em] text-[#FF4D00] font-bold mb-1">Trending</h4>
                <p className="font-heading text-lg text-white">SnapEats &nbsp;4.9★</p>
            </motion.div>

            <div className="fixed bottom-8 sm:bottom-12 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] sm:w-auto max-w-xs sm:max-w-none">
                <button
                    onClick={() => navigate('/login')}
                    className="w-full sm:w-auto bg-[#FF4D00] border-2 border-black text-white px-10 sm:px-16 py-3.5 sm:py-4 text-base sm:text-xl font-mono-label font-bold tracking-widest hover:bg-black hover:text-[#FF4D00] hover:border-[#FF4D00] transition-all hover:scale-105 active:scale-95 shadow-[6px_6px_0_#000000] group uppercase"
                >
                    START
                    <span className="ml-3 sm:ml-4 opacity-80 group-hover:opacity-100 group-hover:translate-x-1 inline-block transition-all">→</span>
                </button>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,700;1,900&display=swap');
                .font-playfair { font-family: 'Playfair Display', serif; }
            `}} />
        </div>
    );
};

export default Landing;
