import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import api from '../../services/api';
import { useSeason } from '../../context/useSeason';

const ChristmasLottery = () => {
    const { user } = useAuth();
    const { prefersReducedMotion } = useSeason();
    const [lotteryData, setLotteryData] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [revealed, setRevealed] = useState(false);
    const [shuffling, setShuffling] = useState(false);
    const [unauthorized, setUnauthorized] = useState(false);

    useEffect(() => {
        const fetchLotteryData = async () => {
            try {
                const lotteryResponse = await api.get('/api/christmas-lottery');

                setLotteryData(lotteryResponse.data.assignments);
            } catch (err) {
                if (err.response?.status === 403) {
                    setUnauthorized(true);
                } else {
                    setError(err.response?.data?.message || 'Neizdevās ielādēt Ziemassvētku izlozi.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchLotteryData();
    }, []);

    if (loading) return (
        <div className="py-12 px-4">
            <div className="max-w-3xl mx-auto card text-center animate-pulse">🎄 Ielādējas...</div>
        </div>
    );
    if (unauthorized) return <Navigate to="/RegWelcome" replace />;

    const currentYear = new Date().getFullYear();

    const currentUserData = lotteryData?.find(data =>
        String(data.year) === String(currentYear) &&
        data.giver.id === user.id
    );

    const handleReveal = () => {
        setShuffling(true);

        try {
            const audio = new Audio('/sounds/jingle.mp3');
            audio.play()?.catch((error) => {
                console.warn('Neizdevās atskaņot svētku skaņu.', error);
            });
        } catch (error) {
            console.warn('Neizdevās atskaņot svētku skaņu.', error);
        }

        setTimeout(() => {
            setShuffling(false);
            setRevealed(true);
        }, 2500);
    };

    return (
        <div className="christmas-lottery relative overflow-hidden px-4 py-8 sm:py-12">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="christmas-lottery-orb christmas-lottery-orb-one absolute left-6 top-10 h-32 w-32 rounded-full blur-2xl" />
                <div className="christmas-lottery-orb christmas-lottery-orb-two absolute right-8 top-16 h-40 w-40 rounded-full blur-2xl" />
                <div className="christmas-lottery-orb christmas-lottery-orb-three absolute bottom-8 left-1/3 h-36 w-36 rounded-full blur-2xl" />
            </div>

            <div className="relative mx-auto max-w-4xl">
                <div className="mb-7 text-center">
                    <div className="christmas-lottery-badge mb-3 inline-flex items-center gap-2 rounded-full border border-soft bg-warm-beige px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-dark-purple">
                        <span>🎄</span>
                        <span>Ziemassvētki</span>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-dark-purple sm:text-5xl">
                        {currentYear}
                    </h1>
                </div>

                {error && (
                    <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div className="christmas-lottery-panel rounded-[28px] border border-soft bg-white/90 p-4 shadow-soft sm:p-6">
                    {currentUserData ? (
                        <div className="text-center">
                            <div className="christmas-lottery-label mb-5 inline-flex items-center gap-2 rounded-full bg-warm-beige px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-dark-purple">
                                <span>🎅</span>
                                <span>Slepenais vecītis</span>
                            </div>

                            {!revealed ? (
                                <div className="space-y-5 py-2">
                                    <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted">
                                        Uzspied uz dāvanas
                                    </p>
                                    <button
                                        onClick={handleReveal}
                                        type="button"
                                        className={`christmas-lottery-gift mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-soft bg-white text-5xl text-dark-purple shadow-soft transition-all duration-300 sm:h-28 sm:w-28 ${
                                            shuffling && !prefersReducedMotion
                                                ? 'animate-spin scale-110'
                                                : 'hover:-translate-y-1 hover:scale-105 active:scale-95'
                                        }`}
                                    >
                                        🎁
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4 pt-2">
                                    <div className="christmas-lottery-recipient mx-auto max-w-lg rounded-[24px] border border-soft bg-white/90 p-6 text-center shadow-sm">
                                        <h4 className="text-2xl font-black text-dark-purple sm:text-3xl">
                                            {currentUserData.recipient.name}
                                        </h4>
                                        <p className="mt-4 text-sm text-muted">
                                            Tu būsi viņa/viņš slepenais vecītis! 🎁
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="py-3 sm:py-5">
                            <div className="mb-5 flex items-center justify-center gap-3 text-dark-purple">
                                <div className="christmas-lottery-star flex h-10 w-10 items-center justify-center rounded-full bg-warm-beige text-xl text-dark-purple">⭐</div>
                                <h3 className="text-2xl font-bold">Mazā Zvaigznīte</h3>
                            </div>

                            <div className="christmas-lottery-story space-y-4 rounded-[22px] border border-soft bg-white/85 p-5 text-left text-base leading-relaxed text-muted sm:p-6">
                                <p>
                                    Reiz, augstu debesīs, dzīvoja ļoti maza zvaigznīte. Tā bija tik maza, ka gandrīz neviens viņu neredzēja, kad spožākās zvaigznes spīdēja virs pasaules. Viņa bieži skuma un domāja: <span className="italic text-dark-purple">“Kāda gan ir mana nozīme, ja visi skatās tikai uz lielajām?”</span>
                                </p>
                                <p>
                                    Tuvojās Ziemassvētki. Eņģeļi debesīs rosījās, lai sagatavotu nakti, kad cilvēki atceras par mīlestību. Un eņģeļi ievēroja mazo zvaigznīti.
                                </p>
                                <p>
                                    <span className="font-semibold text-dark-purple">“Mēs tieši tevi gaidījām,”</span> smaidīja viņi. <span className="italic">“Zemē ir kāds mazs bērns, kurš jūtas vientuļš. Viņam nepieciešama tava gaismiņa.”</span>
                                </p>
                                <p>
                                    Zvaigznīte pārsteigumā iemirdzējās. Viņa nolaidās pie bērna loga, atstājot mazu gaismas stariņu.
                                </p>
                                <p className="christmas-lottery-story-ending border-t border-soft pt-3 text-dark-purple">
                                    <span className="font-semibold">No tās nakts</span> mazā zvaigznīte saprata: svarīgi ir būt īstajā vietā, īstajā brīdī, un ar savu gaismiņu dāvāt prieku kādam. 💫
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChristmasLottery;
