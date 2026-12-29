import { useState, useMemo } from 'react';
import {
  Headphones,
  MessageSquare,
  HelpCircle,
  Search,
  ChevronDown,
  Send,
  TicketCheck,
  ShieldCheck,
  Clock,
  BookOpen,
  Wallet,
  Crown,
  Users,
  RefreshCw,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { useApp } from '../context/AppContext';
import { SUPPORT_FAQS } from '../data/mockData';

const SUPPORT_CATS = [
  { icon: Wallet, title: 'Wallet & Withdrawals', desc: 'BEP-20 setup, transfers & fees' },
  { icon: Users, title: 'Referrals & Team', desc: 'Invite links, tree & tier rules' },
  { icon: Crown, title: 'Ranks & Global Club', desc: 'Bonuses, pools & eligibility' },
  { icon: RefreshCw, title: 'Re-entry & Products', desc: 'Cycles, passes & order history' },
];

export default function HelpSupport() {
  const { tickets, createTicket } = useApp();
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(SUPPORT_FAQS[0].id);

  // Support ticket form
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Wallet');
  const [message, setMessage] = useState('');

  // Live Chat UI
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'cm1',
      sender: 'agent',
      text: 'Welcome to CLUB36 Member Support. How can we assist you today?',
      time: 'Just now',
    },
  ]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return SUPPORT_FAQS;
    return SUPPORT_FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [faqQuery]);

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!subject.trim()) return;
    createTicket(subject.trim(), category);
    setSubject('');
    setMessage('');
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    const txt = chatInput.trim();
    if (!txt) return;
    setChatMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: txt, time: 'Now' },
      {
        id: `a-${Date.now() + 1}`,
        sender: 'agent',
        text: 'Thanks for reaching out. Our support team logged your message in this preview. You can also submit a formal ticket using the form.',
        time: 'Now',
      },
    ]);
    setChatInput('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Help &"
        titleAccent="Support"
        subtitle="Find answers, create support tickets, or chat with our team."
      />

      {/* Row 1: Support Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Headphones}
          label="Support Coverage"
          value="24 / 7"
          variant="cyan"
        />
        <StatCard
          icon={Clock}
          label="Avg. Response Time"
          value="< 15 min"
          variant="purple"
        />
        <StatCard
          icon={TicketCheck}
          label="Active Tickets"
          value={String(tickets.filter((t) => t.status !== 'Resolved').length)}
          variant="cyan"
        />
        <StatCard
          icon={ShieldCheck}
          label="Resolution Rate"
          value="98.4%"
          trend="+1.2%"
          variant="purple"
        />
      </div>

      {/* Row 2: Support Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {SUPPORT_CATS.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.title}
              type="button"
              onClick={() => setFaqQuery(cat.title.split(' ')[0])}
              className="club-card p-4 text-left hover:border-[#00D9F5] transition-colors cursor-pointer"
            >
              <Icon className="w-6 h-6 text-[#00D9F5] mb-2" />
              <h3 className="font-display font-bold text-sm text-white">{cat.title}</h3>
              <p className="text-xs text-[#9BB4DC] mt-0.5">{cat.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Row 3: Searchable FAQ + Create Ticket */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Frequently Asked Questions"
          icon={HelpCircle}
          className="xl:col-span-7"
        >
          <div className="relative mb-4">
            <Search className="w-4 h-4 text-[#B8C9E8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search FAQs (wallet, commissions, re-entry...)"
              className="club-input w-full pl-10 pr-4 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-2.5">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq) => {
                const isOpen = openFaq === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={`rounded-xl border transition-colors ${
                      isOpen
                        ? 'bg-[#072160]/80 border-[#00D9F5]/60'
                        : 'bg-[#041442]/75 border-[#00A0FF]/25 hover:border-[#00A0FF]/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-white">{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#00D9F5] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3.5 text-xs sm:text-sm text-[#C8D8F5] leading-relaxed">
                        <p className="text-[11px] font-semibold text-[#00D9F5] mb-1">
                          {faq.category}
                        </p>
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-[#9BB4DC] py-6 text-center">
                No FAQs match your search.
              </p>
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Create Support Ticket"
          subtitle="Send a message to the CLUB36 support desk."
          icon={BookOpen}
          className="xl:col-span-5"
        >
          <form onSubmit={handleCreateTicket} className="space-y-3.5 flex-1 flex flex-col">
            <div>
              <label className="block text-xs font-semibold text-[#D6E4FF] mb-1.5">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Briefly describe your request"
                className="club-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D6E4FF] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="club-input w-full px-3.5 py-2.5 text-sm cursor-pointer"
              >
                <option value="Wallet">Wallet &amp; Withdrawals</option>
                <option value="Commissions">Commissions</option>
                <option value="Ranks">Ranks &amp; Rewards</option>
                <option value="Products">Digital Products</option>
                <option value="Account">Account &amp; Security</option>
              </select>
            </div>

            <div className="flex-1 flex flex-col">
              <label className="block text-xs font-semibold text-[#D6E4FF] mb-1.5">
                Message
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Include wallet address or transaction hash if relevant..."
                className="club-input w-full px-3.5 py-2.5 text-sm resize-none flex-1"
              />
            </div>

            <button
              type="submit"
              className="club-btn-primary w-full py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Submit Ticket
            </button>
          </form>
        </SectionCard>
      </div>

      {/* Row 4: Ticket History + Live Chat UI */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Ticket History"
          icon={TicketCheck}
          className="xl:col-span-7"
        >
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[480px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2 pr-3">Ticket ID</th>
                  <th className="py-2 px-3">Subject</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs sm:text-sm">
                {tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-white/[0.04]">
                    <td className="py-3 pr-3 font-mono-num text-[#00D9F5] font-semibold whitespace-nowrap">
                      {t.id}
                    </td>
                    <td className="py-3 px-3 text-white font-medium">{t.subject}</td>
                    <td className="py-3 px-3 text-[#B8C9E8] whitespace-nowrap">{t.category}</td>
                    <td className="py-3 px-3 text-[#B8C9E8] whitespace-nowrap">{t.date}</td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <StatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="Live Chat Support"
          icon={MessageSquare}
          className="xl:col-span-5"
        >
          <div className="flex flex-col h-56 justify-between gap-3">
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-[#087BFF] to-[#7829FF] text-white'
                        : 'bg-[#041442] border border-[#00A0FF]/35 text-[#E2EEFF]'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <p className="text-[10px] opacity-70 mt-1">{msg.time}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type your message..."
                className="club-input flex-1 px-3.5 py-2 text-xs sm:text-sm"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="club-btn-copy px-3.5 py-2 rounded-xl text-white flex items-center justify-center cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
