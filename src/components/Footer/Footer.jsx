import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import BasePopup from '../BasePopoup';

const quickLinks = [
  { label: 'Kalendārs', to: '/calendar' },
  { label: 'Notikumi', to: '/my-events' },
  { label: 'Profils', to: '/profile' },
];

function Footer() {
  const currentYear = new Date().getFullYear();
  const [feedbackType, setFeedbackType] = useState('Ideja');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState('');
  const [sendingFeedback, setSendingFeedback] = useState(false);
  const [feedbackPopupOpen, setFeedbackPopupOpen] = useState(false);

  const submitFeedback = async (event) => {
    event.preventDefault();
    setSendingFeedback(true);
    setFeedbackStatus('');

    try {
      const response = await api.post('/api/feedback', {
        type: feedbackType,
        message: feedbackMessage,
      });
      setFeedbackMessage('');
      setFeedbackStatus(response.data.message);
    } catch (error) {
      const validationMessage = Object.values(error.response?.data?.errors || {}).flat()[0];
      setFeedbackStatus(
        validationMessage || error.response?.data?.message || 'Neizdevās nosūtīt ziņu. Mēģini vēlreiz.'
      );
    } finally {
      setSendingFeedback(false);
    }
  };

  return (
    <footer className="mt-12 border-t border-white/70 bg-white/80 backdrop-blur-xl">
      <div className="section-shell py-8 sm:py-10 lg:py-12">
        <section className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#e6deeb] bg-white/90 p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-medium-purple">Tava balss ir svarīga</p>
            <h2 className="mt-1 text-xl font-black text-dark-purple">Atsauksmes un idejas</h2>
            <p className="mt-1 text-sm text-muted">Padalies ar ieteikumu vai atsauksmi par vietni.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFeedbackStatus('');
              setFeedbackPopupOpen(true);
            }}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#684b82] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#563b70] hover:shadow-md"
          >
            <span aria-hidden="true">✦</span>
            Iesniegt atsauksmi vai ideju
          </button>
        </section>

        {feedbackPopupOpen && (
          createPortal(
            <BasePopup
              title="Atsauksmes un idejas"
              onClose={() => setFeedbackPopupOpen(false)}
              width="720px"
            >
              <p className="mb-5 text-sm leading-6 text-muted">
                Kas tev patīk? Ko varētu uzlabot? Ziņa tiks nosūtīta privāti vietnes veidotājam.
              </p>
              <form onSubmit={submitFeedback} className="space-y-5">
                <fieldset>
                  <legend className="mb-2.5 text-sm font-bold text-dark-purple">Ko vēlies nosūtīt?</legend>
                  <div className="grid grid-cols-2 gap-2 sm:max-w-md">
                    {[
                      { value: 'Ideja', icon: '💡', description: 'Ieteikums jaunai iespējai' },
                      { value: 'Atsauksme', icon: '💬', description: 'Viedoklis par vietni' },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={feedbackType === option.value}
                        onClick={() => setFeedbackType(option.value)}
                        className={`rounded-xl border p-3 text-left transition ${
                          feedbackType === option.value
                            ? 'border-[#684b82] bg-[#f4eff8] ring-2 ring-[#684b82]/10'
                            : 'border-[#e8e3e9] bg-white hover:border-[#cbbbd8] hover:bg-[#fbf9fc]'
                        }`}
                      >
                        <span className="flex items-center gap-2 text-sm font-extrabold text-dark-purple">
                          <span aria-hidden="true">{option.icon}</span>
                          {option.value}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-muted">{option.description}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="feedback-message" className="text-sm font-bold text-dark-purple">Tava ziņa</label>
                    <span className="text-xs text-muted">{feedbackMessage.length}/3000</span>
                  </div>
                  <textarea
                    id="feedback-message"
                    value={feedbackMessage}
                    onChange={(event) => setFeedbackMessage(event.target.value)}
                    required
                    minLength={5}
                    maxLength={3000}
                    rows={4}
                    placeholder="Pastāsti savu domu..."
                    className="w-full resize-y rounded-xl border border-[#dedfd7] bg-[#fcfbfd] px-4 py-3 text-sm leading-6 text-dark-purple outline-none transition placeholder:text-muted/70 focus:border-[#684b82] focus:bg-white focus:ring-4 focus:ring-[#684b82]/10"
                  />
                </div>

                <div className="flex flex-col gap-3 border-t border-[#eeeaf0] pt-4 sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="submit"
                    disabled={sendingFeedback || feedbackMessage.trim().length < 5}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#684b82] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#563b70] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto"
                  >
                    {sendingFeedback ? 'Sūta...' : 'Nosūtīt'}
                    {!sendingFeedback && <span aria-hidden="true">→</span>}
                  </button>
                </div>
                {feedbackStatus && (
                  <p role="status" className="rounded-lg border border-[#d9ead9] bg-[#f1f8f1] px-3 py-2.5 text-sm font-medium text-[#315d39]">
                    {feedbackStatus}
                  </p>
                )}
              </form>
            </BasePopup>,
            document.body
          )
        )}

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.9fr_0.9fr]">
          <div className="rounded-[1.75rem] border border-white/80 bg-white/90 p-5 shadow-soft sm:p-6">
            <div className="eyebrow">
              <span>✦</span>
              <span>Radu Burziņš</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted">
              Digitāla ģimenes vieta kalendāram, notikumiem un svarīgām lietām, ko gribas turēt kopā vienā, skaistā vietā.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {quickLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="rounded-full border border-white/80 bg-white px-4 py-2 text-sm font-bold text-dark-purple shadow-sm transition hover:-translate-y-0.5 hover:shadow-md no-underline"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/80 bg-white/90 p-5 shadow-soft sm:p-6">
            <div className="text-xs font-black uppercase tracking-[0.2em] text-medium-purple">
              Noderīgi
            </div>
            <div className="mt-4 space-y-3">
              <Link to="/info" className="block text-sm font-semibold text-dark-purple no-underline transition hover:text-medium-purple">
                Par mājaslapu
              </Link>
              <Link to="/terms" className="block text-sm font-semibold text-dark-purple no-underline transition hover:text-medium-purple">
                Lietošanas noteikumi
              </Link>
              <Link to="/calendar" className="block text-sm font-semibold text-dark-purple no-underline transition hover:text-medium-purple">
                Atvērt kalendāru
              </Link>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/80 bg-gradient-to-br from-dark-purple via-medium-purple to-[#8a6cff] p-5 text-off-white shadow-xl sm:p-6">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-off-white/75">
              Kontakti
            </div>
            <div className="mt-4 space-y-3 text-sm leading-7 text-off-white/90">
              <p>
                E-pasts
                <br />
                <a href="mailto:mail@raduburzins.lv" className="font-semibold text-off-white no-underline">
                  mail@raduburzins.lv
                </a>
              </p>
            </div>

            <div className="mt-5 rounded-2xl bg-white/15 px-4 py-3 text-sm font-medium text-off-white/90">
              Izstrādāja
              <div className="mt-1 font-black text-off-white">Krists Kārlis Grundmanis</div>
              <a
                href="https://buymeacoffee.com/kanelis"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold text-off-white no-underline transition hover:bg-white/20"
              >
                ☕ Atbalsti mājaslapas izstrādi
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-[1.5rem] border border-white/80 bg-white/85 px-4 py-4 text-sm text-muted shadow-soft sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>&copy; {currentYear} Radu Burziņš. Visas tiesības aizsargātas.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
