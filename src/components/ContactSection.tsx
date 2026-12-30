import { FormEvent, useState } from 'react';
import { Check, Copy, Loader2, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { ContactSubmission, ProfileData } from '../types';
import { EditableText } from './EditableText';

interface ContactSectionProps {
  profile: ProfileData;
  prefillTopic: string;
  editing: boolean;
  onUpdateField: (field: 'availabilityText' | 'email' | 'location', value: string) => void;
  onSubmitMessage: (submission: Omit<ContactSubmission, 'id' | 'sentAt'>) => void;
}

export function ContactSection({
  profile,
  prefillTopic,
  editing,
  onUpdateField,
  onSubmitMessage,
}: ContactSectionProps) {
  const serviceTopics = profile.services
    .map((service) => service.title.trim())
    .filter(Boolean);
  const topicOptions = serviceTopics.length > 0 ? serviceTopics : ['CAD Design', 'Electronics and Integration', 'Prototyping'];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(prefillTopic || topicOptions[0]);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const whatsappDigits = profile.phone.replace(/\D/g, '');
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : '';

  const effectiveTopic =
    prefillTopic && !submitted && (topic === topicOptions[0] || !topicOptions.includes(topic))
      ? prefillTopic
      : topicOptions.includes(topic) || topic === 'General Inquiry'
        ? topic
        : topicOptions[0];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const selectedTopic = effectiveTopic.trim() || 'General Inquiry';

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError('Please enter your name, email address, and a short project note.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Ignore automated bot submissions silently
    if (honeypot) {
      setSubmitted(true);
      return;
    }

    setError('');
    setSending(true);

    try {
      const targetEmail = profile.email.trim();
      const response = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            topic: selectedTopic,
            message: trimmedMessage,
            _replyto: trimmedEmail,
            _subject: `New Portfolio Inquiry — ${selectedTopic}`,
            _template: 'table',
          }),
        }
      );

      const result = (await response.json().catch(() => null)) as {
        success?: string | boolean;
        message?: string;
      } | null;

      const isSuccess =
        response.ok &&
        result?.success !== false &&
        result?.success !== 'false';

      if (!isSuccess) {
        const msg = result?.message || '';
        if (/activation/i.test(msg)) {
          setError(
            `This contact form is waiting for email activation. Please email ${targetEmail} directly or reach out via WhatsApp.`
          );
        } else {
          setError(
            `Unable to send your message right now. Please try again or email ${targetEmail} directly.`
          );
        }
        return;
      }

      onSubmitMessage({
        name: trimmedName,
        email: trimmedEmail,
        topic: selectedTopic,
        message: trimmedMessage,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setError(
        `Network error while sending your message. Please email ${profile.email.trim()} directly or reach out via WhatsApp.`
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="bg-[#111110] text-[#F7F7F5] py-20 md:py-28">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <p className="text-sm text-[#A8A8A2]">Start a Conversation</p>
              <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight leading-[1.08] text-white">
                Have a project in mind? Let&apos;s talk.
              </h2>
              <p className="text-[15px] leading-relaxed text-[#C2C2BC] max-w-md">
                {editing ? (
                  <EditableText
                    value={profile.availabilityText}
                    onChange={(v) => onUpdateField('availabilityText', v)}
                    editing={editing}
                    multiline
                    ariaLabel="Edit availability note"
                  />
                ) : (
                  profile.availabilityText.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                    part.startsWith('**') && part.endsWith('**') ? (
                      <strong key={idx} className="font-semibold text-white">
                        {part.slice(2, -2)}
                      </strong>
                    ) : (
                      <span key={idx}>{part}</span>
                    )
                  )
                )}{' '}
                Share a brief note on scope and timeline—I typically reply within 1–2 business days.
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/15">
              <div className="flex items-center justify-between gap-4 py-2">
                <div className="flex items-center gap-3 min-w-0">
                  <Mail className="w-4 h-4 text-[#A8A8A2] shrink-0" />
                  {editing ? (
                    <EditableText
                      value={profile.email}
                      onChange={(v) => onUpdateField('email', v)}
                      editing={editing}
                      className="text-sm md:text-base font-medium text-white truncate"
                      ariaLabel="Edit contact email"
                    />
                  ) : (
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-sm md:text-base font-medium text-white hover:underline underline-offset-4 truncate"
                    >
                      {profile.email}
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>

              {whatsappUrl && (
                <div className="flex items-center gap-3 py-2 text-sm text-[#C2C2BC]">
                  <MessageCircle className="w-4 h-4 text-[#A8A8A2] shrink-0" />
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {profile.phone}
                  </a>
                </div>
              )}

              <div className="flex items-center gap-3 py-2 text-sm text-[#C2C2BC]">
                <MapPin className="w-4 h-4 text-[#A8A8A2] shrink-0" />
                <EditableText
                  value={profile.location}
                  onChange={(v) => onUpdateField('location', v)}
                  editing={editing}
                  ariaLabel="Edit contact location"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-[#C2C2BC]">
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white hover:underline underline-offset-4 transition-colors"
              >
                LinkedIn
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white hover:underline underline-offset-4 transition-colors"
              >
                GitHub
              </a>
              <a
                href={profile.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white hover:underline underline-offset-4 transition-colors"
              >
                Instagram
              </a>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#1A1A18] rounded-2xl p-6 md:p-8 border border-white/10">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-[#1D4ED8] flex items-center justify-center text-white">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-white">
                  Message Sent
                </h3>
                <p className="text-sm text-[#C2C2BC] max-w-md mx-auto leading-relaxed">
                  Thanks for reaching out. Your message has been sent to {profile.email}—expect a reply within 1–2 business days.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-4 py-2 text-sm font-medium text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <input
                  type="text"
                  name="_honey"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-[#C2C2BC] mb-2">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Pratama"
                      className="w-full px-3.5 py-2.5 text-sm text-white bg-[#111110] border border-white/15 rounded-lg placeholder:text-[#73736E] focus:border-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-medium text-[#C2C2BC] mb-2">
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full px-3.5 py-2.5 text-sm text-white bg-[#111110] border border-white/15 rounded-lg placeholder:text-[#73736E] focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-xs font-medium text-[#C2C2BC] mb-2">
                    Project Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={effectiveTopic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm text-white bg-[#111110] border border-white/15 rounded-lg focus:border-[#1D4ED8]"
                  >
                    {topicOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                    <option value="General Inquiry">General Inquiry</option>
                    {prefillTopic &&
                      prefillTopic !== 'General Inquiry' &&
                      !topicOptions.includes(prefillTopic) && (
                        <option value={prefillTopic}>{prefillTopic}</option>
                      )}
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-[#C2C2BC] mb-2">
                    Project Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Goals, desired timeline, or links to reference models..."
                    className="w-full px-3.5 py-2.5 text-sm text-white bg-[#111110] border border-white/15 rounded-lg placeholder:text-[#73736E] focus:border-[#1D4ED8] resize-none"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-[#FCA5A5]" role="alert">
                    {error}
                  </p>
                )}

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-[#A8A8A2]">
                    Messages are sent directly to {profile.email}.
                  </p>
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {sending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
