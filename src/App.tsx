import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Ticket as TicketIcon,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { api, RequestError, setCsrf } from './api';
import { KnowledgeBase, RelatedGuides } from './KnowledgeBase';
import {
  categories,
  categoryLabels,
  priorities,
  statusLabels,
  statuses,
  transitions,
  type Category,
  type Priority,
  type Session,
  type StaffMember,
  type Status,
  type Summary,
  type Ticket,
  type TicketDetail,
  type TicketPage,
  type User,
} from '../shared/types';

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Try again.';
const dateLabel = (date: string) =>
  new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  );
const timeLabel = (time: string) =>
  new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(time));
const initials = (name: string) =>
  name
    .split(' ')
    .map((v) => v[0])
    .slice(0, 2)
    .join('');
const isOverdue = (t: Ticket) =>
  t.dueDate < new Date().toISOString().slice(0, 10) && !['resolved', 'closed'].includes(t.status);
const StatusBadge = ({ value }: { value: Status }) => (
  <span className={`status status-${value}`}>
    <i />
    {statusLabels[value]}
  </span>
);
const Brand = ({ light = false }: { light?: boolean }) => (
  <div className={`brand ${light ? 'brand-light' : ''}`}>
    <img className="brand-symbol" src="/favicon.svg" alt="" width="40" height="40" />
    <div>
      CampusDesk<small>A better campus, together</small>
    </div>
  </div>
);

function Modal({
  children,
  onClose,
  label,
  wide = false,
}: {
  children: ReactNode;
  onClose: () => void;
  label: string;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    return () => {
      dialog?.close();
      const target = opener?.isConnected ? opener : document.getElementById('workspace-content');
      target?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`dialog ${wide ? 'dialog-wide' : ''}`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}

function Login({ onLogin }: { onLogin: (session: Session) => void }) {
  const [role, setRole] = useState<'student' | 'staff'>('student'),
    [register, setRegister] = useState(false);
  const [email, setEmail] = useState('student@campus.example.test'),
    [password, setPassword] = useState('CampusDemo!2026'),
    [name, setName] = useState('');
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  function demo(next: 'student' | 'staff') {
    setRole(next);
    setRegister(false);
    setEmail(`${next}@campus.example.test`);
    setPassword('CampusDemo!2026');
    setError('');
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const session = await api<Session>(`/auth/${register ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(register ? { name, email, password } : { email, password }),
      });
      setCsrf(session.csrfToken);
      onLogin(session);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-layout">
      <section className="login-story">
        <Brand light />
        <div className="story-copy">
          <span className="story-eyebrow">
            <span />
            YOUR CAMPUS, CONNECTED
          </span>
          <h1>
            A little help.
            <br />A better campus.
          </h1>
          <p>
            From a flickering light to a tricky login,
            <br />
            the right people are just a request away.
          </p>
          <div className="story-visual">
            <div className="visual-orbit" />
            <div className="visual-building">
              <Building2 size={84} strokeWidth={1} />
              <span>Here for your everyday</span>
            </div>
            <div className="floating-card floating-one">
              <span className="mini-icon mint">
                <Check size={19} />
              </span>
              <div>
                Problem solved<small>One less thing to worry about</small>
              </div>
            </div>
            <div className="floating-card floating-two">
              <span className="mini-icon peach">
                <MessageSquare size={19} />
              </span>
              <div>
                People, not inboxes<small>Clear updates along the way</small>
              </div>
            </div>
          </div>
        </div>
        <div className="story-footer">
          <ShieldCheck size={17} />A thoughtful workspace for students and staff.
        </div>
      </section>
      <section className="login-form-area">
        <span className="demo-label">
          <Sparkles size={14} />
          PORTFOLIO DEMO
        </span>
        <div className="login-box">
          <span className="eyebrow">LET'S GET YOU SETTLED</span>
          <h2>{register ? 'Join your campus.' : 'Welcome back.'}</h2>
          <p>
            {register
              ? 'Create a student account to submit your own requests.'
              : 'Your next step starts right here.'}
          </p>
          {!register && (
            <div className="demo-tabs" aria-label="Choose a fictional demo account">
              <button
                className={role === 'student' ? 'active' : ''}
                onClick={() => demo('student')}
              >
                <GraduationCap size={17} />
                Student demo
              </button>
              <button className={role === 'staff' ? 'active' : ''} onClick={() => demo('staff')}>
                <Wrench size={17} />
                Staff demo
              </button>
            </div>
          )}
          <form onSubmit={submit}>
            {register && (
              <label>
                Full name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  required
                  placeholder="Your name"
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={190}
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={register ? 12 : 1}
                maxLength={200}
                autoComplete={register ? 'new-password' : 'current-password'}
                required
              />
              {register && <small>Use at least 12 characters.</small>}
            </label>
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <button className="button primary full" disabled={busy}>
              {busy ? 'Please wait…' : register ? 'Create student account' : 'Enter workspace'}
              <ArrowRight size={18} />
            </button>
          </form>
          <button
            className="text-button login-switch"
            onClick={() => {
              setRegister(!register);
              setError('');
              if (!register) {
                setName('');
                setEmail('');
                setPassword('');
              } else demo('student');
            }}
          >
            {register ? 'Already have an account? Sign in' : 'New here? Create a student account'}
          </button>
          <div className="demo-note">
            <LockKeyhole size={16} />
            <p>
              Demo accounts and requests are fictional. Use sample information when exploring this
              project.
            </p>
          </div>
        </div>
        <span className="login-bottom">CAMPUSDESK · SUPPORT WITH A HUMAN TOUCH</span>
      </section>
    </main>
  );
}

function NewRequest({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (ticket: TicketDetail) => void;
}) {
  const [title, setTitle] = useState(''),
    [description, setDescription] = useState(''),
    [category, setCategory] = useState<Category>('facilities'),
    [priority, setPriority] = useState<Priority>('normal');
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const pending = useRef(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      onCreated(
        await api<TicketDetail>('/tickets', {
          method: 'POST',
          body: JSON.stringify({ title, description, category, priority }),
        }),
      );
    } catch (error) {
      setError(errorText(error));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal
      onClose={() => {
        if (!pending.current) onClose();
      }}
      label="Create a support request"
    >
      <div className="dialog-heading">
        <div>
          <span className="eyebrow">WE'RE HERE TO HELP</span>
          <h2>What can we help with?</h2>
          <p className="dialog-intro">A few details give the right team a good place to start.</p>
        </div>
        <button
          className="icon-button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close new request"
        >
          <X size={20} />
        </button>
      </div>
      <form className="request-form" onSubmit={submit} aria-busy={busy}>
        <fieldset className="new-request-fields" disabled={busy}>
          <div className="form-grid">
            <label>
              <span id="request-category-label">Service area</span>
              <select
                aria-labelledby="request-category-label"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabels[c]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span id="request-priority-label">Priority</span>
              <select
                aria-labelledby="request-priority-label"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {p[0].toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Short title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              minLength={5}
              maxLength={120}
              required
              placeholder="e.g. Wi-Fi won't connect in the library"
            />
          </label>
          <label>
            Tell us a little more
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              minLength={20}
              maxLength={5000}
              rows={5}
              required
              placeholder="What happened, where, and what have you tried?"
            />
            <small className="form-counter">
              <span>20 characters minimum · Include a location when relevant.</span>
              <span>{description.length}/5000</span>
            </small>
          </label>
          <RelatedGuides category={category} query={title} />
          <div className="form-hint">
            <Clock3 size={19} />
            <span>
              <b>
                Initial target: {priority === 'high' ? '2' : priority === 'normal' ? '5' : '7'}{' '}
                calendar days.
              </b>{' '}
              Staff can adjust this planning date after reviewing your request.
            </span>
          </div>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <div className="dialog-actions">
            <button type="button" className="button secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="button primary" disabled={busy}>
              {busy ? 'Submitting…' : 'Submit request'}
              <ArrowUpRight size={17} />
            </button>
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}

function RequestDetail({
  ticketId,
  initial,
  user,
  staff,
  onClose,
  onUpdated,
}: {
  ticketId: string;
  initial?: TicketDetail;
  user: User;
  staff: StaffMember[];
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [ticket, setTicket] = useState<TicketDetail | null>(initial ?? null),
    [loading, setLoading] = useState(!initial),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>('new'),
    [priority, setPriority] = useState<Priority>('normal'),
    [assigned, setAssigned] = useState(''),
    [priority, setPriority] = useState(''),
    [due, setDue] = useState(''),
    [dueDate, setDueDate] = useState('');
  const [reply, setReply] = useState(''),
    [visibility, setVisibility] = useState<'public' | 'private'>('public');
  async function refresh() {
    setLoading(true);
    setError('');
    try {
      setTicket(await api<TicketDetail>(`/tickets/${ticketId}`));
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (!initial) void refresh();
  }, [ticketId]);
  useEffect(() => {
    if (ticket) {
      setStatus(ticket.status);
      setPriority(ticket.priority);
      setAssigned(ticket.assignedTo === null ? '' : String(ticket.assignedTo));
      setDueDate(ticket.dueDate);
    }
  }, [ticket]);
  async function save() {
    if (!ticket || busy) return;
    const body = JSON.stringify({
      version: ticket.version,
      status,
      priority,
      assignedTo: assigned ? Number(assigned) : null,
      dueDate,
    });
    setBusy(true);
    setError('');
    try {
      setTicket(await api<TicketDetail>(`/tickets/${ticket.id}`, { method: 'PATCH', body }));
      onUpdated();
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }
  async function send(event: FormEvent) {
    event.preventDefault();
    if (!ticket || busy) return;
    const body = JSON.stringify({ body: reply, visibility });
    setBusy(true);
    setError('');
    try {
      setTicket(
        await api<TicketDetail>(`/tickets/${ticket.id}/comments`, { method: 'POST', body }),
      );
      setReply('');
      onUpdated();
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }
  const changed =
    ticket &&
    (status !== ticket.status ||
      priority !== ticket.priority ||
      assigned !== (ticket.assignedTo === null ? '' : String(ticket.assignedTo)) ||
      dueDate !== ticket.dueDate);
  return (
    <Modal onClose={onClose} label="Support request details" wide>
      <div className="detail-top">
        <button className="text-button" onClick={onClose}>
          <ArrowLeft size={16} />
          Back to requests
        </button>
        <button className="icon-button" onClick={onClose} aria-label="Close request details">
          <X size={20} />
        </button>
      </div>
      {loading ? (
        <div className="loading-block">Opening your request…</div>
      ) : ticket ? (
        <>
          <div className="detail-title">
            <span className="reference">
              {ticket.reference} <span>· {categoryLabels[ticket.category]}</span>
            </span>
            <h2>{ticket.title}</h2>
            <div className="detail-tags">
              <StatusBadge value={ticket.status} />
              <span className={`priority priority-${ticket.priority}`}>
                <i />
                {ticket.priority} priority
              </span>
              <span className="muted">Opened {dateLabel(ticket.createdAt.slice(0, 10))}</span>
            </div>
            <ol className="request-journey" aria-label="Request stages">
              {statuses.map((stage, index) => (
                <li
                  key={stage}
                  className={stage === ticket.status ? 'current' : ''}
                  aria-current={stage === ticket.status ? 'step' : undefined}
                >
                  <span>{index + 1}</span>
                  {statusLabels[stage]}
                </li>
              ))}
            </ol>
          </div>
          <div className="detail-grid">
            <section className="conversation">
              <div className="description-card">
                <div className="comment-heading">
                  <span className="avatar small">{initials(ticket.studentName)}</span>
                  <div>
                    <b>{ticket.studentName}</b>
                    <small>Original request</small>
                  </div>
                </div>
                <p className="preserve-text">{ticket.description}</p>
              </div>
              <h3 className="section-label">
                CONVERSATION <span>{ticket.comments.length}</span>
              </h3>
              {ticket.comments.length === 0 && (
                <p className="empty-conversation">No replies yet. Updates will appear here.</p>
              )}
              {ticket.comments.map((comment) => (
                <article
                  key={comment.id}
                  className={`comment ${comment.visibility === 'private' ? 'private-comment' : ''}`}
                >
                  <div className="comment-heading">
                    <span
                      className={`avatar small ${comment.authorRole === 'staff' ? 'staff-avatar' : ''}`}
                    >
                      {initials(comment.authorName)}
                    </span>
                    <div>
                      <b>
                        {comment.authorName}{' '}
                        {comment.authorRole === 'staff' && (
                          <span className="staff-label">Staff</span>
                        )}
                      </b>
                      <small>{timeLabel(comment.createdAt)}</small>
                    </div>
                    {comment.visibility === 'private' && (
                      <span className="internal-label">
                        <LockKeyhole size={12} />
                        Internal note
                      </span>
                    )}
                  </div>
                  <p className="preserve-text">{comment.body}</p>
                </article>
              ))}
              {ticket.status === 'closed' ? (
                <div className="closed-note">
                  <CheckCheck size={18} />
                  This request is closed. Staff can reopen it if more help is needed.
                </div>
              ) : (
                <form
                  aria-busy={busy}
                  className={`reply-form ${visibility === 'private' ? 'reply-private' : ''}`}
                  onSubmit={send}
                >
                  {user.role === 'staff' && (
                    <div className="reply-tabs">
                      <button
                        type="button"
                        disabled={busy}
                        aria-pressed={visibility === 'public'}
                        className={visibility === 'public' ? 'active' : ''}
                        onClick={() => setVisibility('public')}
                      >
                        <MessageSquare size={14} />
                        Public reply
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        aria-pressed={visibility === 'private'}
                        className={visibility === 'private' ? 'active' : ''}
                        onClick={() => setVisibility('private')}
                      >
                        <LockKeyhole size={14} />
                        Internal note
                      </button>
                    </div>
                  )}
                  <label className="sr-only" htmlFor="reply">
                    {visibility === 'private' ? 'Internal note' : 'Public reply'}
                  </label>
                  <textarea
                    disabled={busy}
                    id="reply"
                    aria-describedby="reply-audience"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    maxLength={3000}
                    required
                    rows={3}
                    placeholder={
                      visibility === 'private'
                        ? 'Only staff can see this note…'
                        : 'Add a question or an update…'
                    }
                  />
                  <div className="reply-bottom">
                    <small id="reply-audience">
                      {visibility === 'private'
                        ? 'Visible to staff only'
                        : 'Visible to the student and staff'}
                    </small>
                    <button className="button primary compact" disabled={busy || !reply.trim()}>
                      {busy ? 'Saving…' : visibility === 'private' ? 'Add note' : 'Send reply'}
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                </form>
              )}
            </section>
            <aside className="detail-meta">
              <h3 className="section-label">REQUEST DETAILS</h3>
              {user.role === 'staff' ? (
                <div className="staff-controls">
                  <label>
                    Status
                    <select
                      disabled={busy}
                      value={status}
                      onChange={(e) => setStatus(e.target.value as Status)}
                    >
                      {[ticket.status, ...transitions[ticket.status]].map((s) => (
                        <option key={s} value={s}>
                          {statusLabels[s]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Assigned to
                    <select
                      disabled={busy}
                      value={assigned}
                      onChange={(e) => setAssigned(e.target.value)}
                    >
                      <option value="">Unassigned</option>
                      {staff.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Priority
                    <select
                      disabled={busy}
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as Priority)}
                    >
                      {priorities.map((p) => (
                        <option key={p} value={p}>
                          {p[0].toUpperCase() + p.slice(1)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Target date
                    <input
                      disabled={busy}
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      required
                    />
                  </label>
                  <p className="edit-state" role="status">
                    {changed ? 'You have unsaved changes.' : 'Request details are up to date.'}
                  </p>
                  <button
                    className="button primary full compact"
                    onClick={save}
                    disabled={busy || !changed}
                  >
                    {busy ? 'Saving…' : 'Save changes'}
                    <Check size={16} />
                  </button>
                </div>
              ) : (
                <dl>
                  <dt>Assigned to</dt>
                  <dd>{ticket.assignedName || 'Awaiting assignment'}</dd>
                  <dt>Target date</dt>
                  <dd className={isOverdue(ticket) ? 'overdue' : ''}>
                    {dateLabel(ticket.dueDate)}
                    {isOverdue(ticket) && ' · Overdue'}
                  </dd>
                  <dt>Service area</dt>
                  <dd>{categoryLabels[ticket.category]}</dd>
                </dl>
              )}
              <h3 className="section-label activity-label">ACTIVITY</h3>
              <ol className="activity-list">
                {ticket.events.map((event) => (
                  <li key={event.id}>
                    <i />
                    <b>{event.message}</b>
                    <small>
                      {event.actorName} · {timeLabel(event.createdAt)}
                    </small>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </>
      ) : null}
      {error && (
        <div className="detail-error">
          <div className="form-error" role="alert">
            {error}
          </div>
          <button className="text-button" onClick={refresh}>
            Refresh request
          </button>
        </div>
      )}
    </Modal>
  );
}

function Workspace({
  session,
  onLogout,
}: {
  session: Session & { user: User };
  onLogout: () => void;
}) {
  const user = session.user,
    staffView = user.role === 'staff';
  const [nav, setNav] = useState<'overview' | 'tickets' | 'guide' | 'knowledge'>('overview'),
    [create, setCreate] = useState(false),
    [selected, setSelected] = useState<{ id: string; initial?: TicketDetail } | null>(null);
  const [page, setPage] = useState<TicketPage>({ tickets: [], total: 0, page: 1, pages: 1 }),
    [summary, setSummary] = useState<Summary | null>(null),
    [staff, setStaff] = useState<StaffMember[]>([]);
  const [search, setSearch] = useState(''),
    [debounced, setDebounced] = useState(''),
    [status, setStatus] = useState(''),
    [category, setCategory] = useState(''),
    [assigned, setAssigned] = useState(''),
    [pageNumber, setPageNumber] = useState(1),
    [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [toast, setToast] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    setPageNumber(1);
  }, [debounced, status, category, assigned, priority, due]);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const query = new URLSearchParams({ page: String(pageNumber) });
    if (debounced) query.set('search', debounced);
    if (status) query.set('status', status);
    if (category) query.set('category', category);
    if (assigned) query.set('assigned', assigned);
    if (priority) query.set('priority', priority);
    if (due) query.set('due', due);
    Promise.all([
      api<TicketPage>(`/tickets?${query}`, { signal: controller.signal }),
      api<Summary>('/summary', { signal: controller.signal }),
    ])
      .then(([page, summary]) => {
        setPage(page);
        setSummary(summary);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setError(errorText(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [debounced, status, category, assigned, priority, due, pageNumber, revision]);
  useEffect(() => {
    if (staffView)
      api<StaffMember[]>('/staff')
        .then(setStaff)
        .catch((error) => setError(errorText(error)));
  }, [staffView]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(timer);
  }, [toast]);
  const reload = () => setRevision((v) => v + 1);
  function resetFilters() {
    setStatus('');
    setCategory('');
    setAssigned('');
    setPriority('');
    setDue('');
    setSearch('');
    setDebounced('');
    setPageNumber(1);
  }
  function openQueue() {
    resetFilters();
    setStatus('open');
    if (staffView) setAssigned('unassigned');
    setNav('tickets');
  }
  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST', body: '{}' });
      onLogout();
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) onLogout();
      else setToast(errorText(error));
    }
  }
  const hasFilters = !!(search || status || category || assigned || priority || due);
  const metrics = [
    {
      label: 'Open requests',
      value: summary?.open,
      icon: Inbox,
      theme: 'mint',
      note: staffView ? 'Across the campus queue' : 'Your requests in progress',
    },
    {
      label: 'Awaiting assignment',
      value: summary?.unassigned,
      icon: Users,
      theme: 'cream',
      note: staffView ? 'Ready for a team member' : 'Waiting for a team member',
    },
    {
      label: 'Resolved & closed',
      value: summary?.resolved,
      icon: CheckCheck,
      theme: 'lilac',
      note: 'Requests taken care of',
    },
    {
      label: 'Past target date',
      value: summary?.overdue,
      icon: Clock3,
      theme: 'peach',
      note: 'Open requests needing an update',
    },
  ];
  const pageTitle =
    nav === 'knowledge'
      ? 'Knowledge library'
      : nav === 'guide'
        ? 'Request guide'
        : nav === 'tickets'
          ? staffView
            ? 'Service queue'
            : 'My requests'
          : 'Overview';
  return (
    <div className="app-layout">
      <a className="skip-link" href="#workspace-content">
        Skip to workspace
      </a>
      <aside className="sidebar">
        <Brand light />
        <span className="sidebar-label">YOUR WORKSPACE</span>
        <nav aria-label="Main navigation">
          <button
            className={`nav-item ${nav === 'overview' ? 'active' : ''}`}
            aria-current={nav === 'overview' ? 'page' : undefined}
            onClick={() => setNav('overview')}
          >
            <LayoutDashboard size={19} />
            Overview
          </button>
          <button
            className={`nav-item ${nav === 'tickets' ? 'active' : ''}`}
            aria-current={nav === 'tickets' ? 'page' : undefined}
            onClick={() => setNav('tickets')}
          >
            <TicketIcon size={19} />
            {staffView ? 'Service queue' : 'My requests'}
            <span>{summary?.open ?? '—'}</span>
          </button>
          <button
            className={`nav-item ${nav === 'guide' ? 'active' : ''}`}
            aria-current={nav === 'guide' ? 'page' : undefined}
            onClick={() => setNav('guide')}
          >
            <CircleHelp size={19} />
            Request guide
          </button>
          <button
            className={`nav-item ${nav === 'knowledge' ? 'active' : ''}`}
            aria-current={nav === 'knowledge' ? 'page' : undefined}
            onClick={() => setNav('knowledge')}
          >
            <BookOpen size={19} />
            Knowledge library
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon">
              <MessageSquare size={19} />
            </span>
            <b>
              A clear request.
              <br />A helpful next step.
            </b>
            <p>A few useful details help the right team get started.</p>
            <button className="text-button" onClick={() => setNav('guide')}>
              Read the guide <ArrowRight size={14} />
            </button>
          </div>
          <div className="profile">
            <span className={`avatar ${staffView ? 'staff-avatar' : ''}`}>
              {initials(user.name)}
            </span>
            <div>
              <b>{user.name}</b>
              <small>{staffView ? 'Staff workspace' : 'Student workspace'}</small>
            </div>
            <button className="icon-button" onClick={logout} aria-label="Sign out">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <span className="breadcrumb">
            Workspace <ChevronRight size={14} />
            <b>{pageTitle}</b>
          </span>
          <div>
            <span className="campus-pill">
              <span />
              DEMO CAMPUS
            </span>
            <span className="role-pill">
              {staffView ? <ShieldCheck size={15} /> : <GraduationCap size={15} />}
              {staffView ? 'Staff' : 'Student'}
            </span>
          </div>
        </header>
        <main className="content" id="workspace-content" tabIndex={-1}>
          {nav === 'knowledge' ? (
            <KnowledgeBase user={user} onExpired={onLogout} onRequest={() => setCreate(true)} />
          ) : nav === 'guide' ? (
            <Guide staff={staffView} />
          ) : (
            <>
              <section className={`page-heading ${nav === 'overview' ? 'overview-heading' : ''}`}>
                <div>
                  <span className="eyebrow">
                    {staffView ? 'CAMPUS SUPPORT, CONNECTED' : 'YOUR CAMPUS SUPPORT SPACE'}
                  </span>
                  <h1>
                    {nav === 'tickets'
                      ? staffView
                        ? 'Service queue'
                        : 'Your requests'
                      : staffView
                        ? 'Keep campus moving.'
                        : `Hello, ${user.name.split(' ')[0]}.`}
                  </h1>
                  <p>
                    {staffView
                      ? 'Find the next request. Give someone a clear way forward.'
                      : 'A little help, and a clear view of what happens next.'}
                  </p>
                </div>
                {!staffView && (
                  <button className="button primary" onClick={() => setCreate(true)}>
                    <Plus size={18} />
                    New request
                  </button>
                )}
              </section>
              {nav === 'overview' && (
                <>
                  <div className="section-heading">
                    <h2>At a glance</h2>
                    <span>Current request totals</span>
                  </div>
                  <section className="metrics" aria-label="Request summary">
                    {metrics.map((m) => (
                      <article className={`metric metric-${m.theme}`} key={m.label}>
                        <div className="metric-top">
                          <span>{m.label}</span>
                          <span className={`mini-icon ${m.theme}`}>
                            <m.icon size={19} />
                          </span>
                        </div>
                        <strong>{m.value ?? '—'}</strong>
                        <small>{m.note}</small>
                      </article>
                    ))}
                  </section>
                  <section className="workspace-prompt">
                    <span className="prompt-icon">
                      {staffView ? <Users size={23} /> : <MessageSquare size={23} />}
                    </span>
                    <div>
                      <h2>
                        {staffView
                          ? 'A helping hand starts here.'
                          : 'Your next update is one click away.'}
                      </h2>
                      <p>
                        {staffView
                          ? 'Review unassigned requests and connect them with the right person.'
                          : 'Open a request to read replies, share details, or check its target date.'}
                      </p>
                    </div>
                    <button className="button secondary" onClick={openQueue}>
                      {staffView ? 'Review unassigned' : 'View open requests'}
                      <ArrowRight size={16} />
                    </button>
                  </section>
                </>
              )}
              <section className="queue-card" aria-labelledby="queue-title" aria-busy={loading}>
                <div className="queue-heading">
                  <div>
                    <span className="eyebrow">
                      {staffView ? 'SHARED SERVICE QUEUE' : 'YOUR REQUEST HISTORY'}
                    </span>
                    <h2 id="queue-title">
                      {staffView ? 'Campus requests' : 'Support requests'}
                      <span>{loading ? '…' : page.total}</span>
                    </h2>
                    <p>
                      {staffView
                        ? 'Every request has a person behind it.'
                        : 'Conversations, progress, and the people helping you.'}
                    </p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => {
                      resetFilters();
                      reload();
                    }}
                  >
                    <SlidersHorizontal size={16} />
                    Reset filters
                  </button>
                </div>
                <div className="filters">
                  <label className="search-box">
                    <span>Search requests</span>
                    <div>
                      <Search size={17} />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        maxLength={100}
                        placeholder="Title or CD- number"
                      />
                    </div>
                  </label>
                  <label>
                    <span>Status</span>
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                      <option value="">All statuses</option>
                      <option value="open">Open requests</option>
                      {statuses.map((s) => (
                        <option value={s} key={s}>
                          {statusLabels[s]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Service area</span>
                    <select value={category} onChange={(e) => setCategory(e.target.value)}>
                      <option value="">All service areas</option>
                      {categories.map((c) => (
                        <option value={c} key={c}>
                          {categoryLabels[c]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Priority filter</span>
                    <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                      <option value="">All priorities</option>
                      <option value="high">High</option>
                      <option value="normal">Normal</option>
                      <option value="low">Low</option>
                    </select>
                  </label>
                  <label>
                    <span>Target date</span>
                    <select value={due} onChange={(e) => setDue(e.target.value)}>
                      <option value="">Any target date</option>
                      <option value="overdue">Past target date</option>
                      <option value="today">Due today</option>
                    </select>
                  </label>
                  {staffView && (
                    <label>
                      <span>Assignment</span>
                      <select value={assigned} onChange={(e) => setAssigned(e.target.value)}>
                        <option value="">Anyone assigned</option>
                        <option value="mine">Assigned to me</option>
                        <option value="unassigned">Unassigned</option>
                      </select>
                    </label>
                  )}
                </div>
                {hasFilters && (
                  <div className="filter-summary">
                    <span>Filtered by</span>
                    {search && (
                      <button onClick={() => setSearch('')} aria-label="Clear search filter">
                        Search: {search}
                        <X size={13} />
                      </button>
                    )}
                    {status && (
                      <button onClick={() => setStatus('')} aria-label="Clear status filter">
                        {status === 'open' ? 'Open requests' : statusLabels[status as Status]}
                        <X size={13} />
                      </button>
                    )}
                    {category && (
                      <button
                        onClick={() => setCategory('')}
                        aria-label="Clear service area filter"
                      >
                        {categoryLabels[category as Category]}
                        <X size={13} />
                      </button>
                    )}
                    {priority && (
                      <button onClick={() => setPriority('')} aria-label="Clear priority filter">
                        Priority: {priority}
                        <X size={13} />
                      </button>
                    )}
                    {due && (
                      <button onClick={() => setDue('')} aria-label="Clear target date filter">
                        {due === 'overdue' ? 'Past target date' : 'Due today'}
                        <X size={13} />
                      </button>
                    )}
                    {assigned && (
                      <button onClick={() => setAssigned('')} aria-label="Clear assignment filter">
                        {assigned === 'mine' ? 'Assigned to me' : 'Unassigned'}
                        <X size={13} />
                      </button>
                    )}
                  </div>
                )}
                {error ? (
                  <div className="queue-error" role="alert">
                    <p>{error}</p>
                    <button className="button secondary compact" onClick={reload}>
                      Try again
                    </button>
                  </div>
                ) : loading ? (
                  <div className="loading-block" role="status">
                    Gathering your requests…
                  </div>
                ) : !page.tickets.length ? (
                  <div className="empty-state">
                    <span className="empty-icon">
                      <Inbox size={30} />
                    </span>
                    <h3>{hasFilters ? 'No matching requests.' : 'A clear queue.'}</h3>
                    <p>
                      {hasFilters
                        ? 'Try a different search or remove a filter.'
                        : staffView
                          ? 'New requests will appear here.'
                          : 'When you need a hand, start with a new request.'}
                    </p>
                    {hasFilters && (
                      <button className="button secondary compact" onClick={resetFilters}>
                        Clear all filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table role="table">
                      <caption className="sr-only">
                        {staffView ? 'Campus support requests' : 'Your support requests'}
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">Request</th>
                          <th scope="col">Status</th>
                          <th scope="col">Priority</th>
                          <th scope="col">{staffView ? 'Assigned to' : 'Service area'}</th>
                          <th scope="col">Target date</th>
                          <th scope="col">
                            <span className="sr-only">Open details</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {page.tickets.map((ticket) => (
                          <tr key={ticket.id}>
                            <td>
                              <button
                                className="ticket-link"
                                onClick={() => setSelected({ id: ticket.id })}
                              >
                                <span className="reference">{ticket.reference}</span>
                                <b>{ticket.title}</b>
                                <small>
                                  {staffView
                                    ? ticket.studentName
                                    : ticket.assignedName || 'Awaiting assignment'}
                                  <span>·</span>
                                  <MessageSquare size={13} />
                                  {ticket.commentCount}
                                  <span className="sr-only">replies</span>
                                </small>
                              </button>
                            </td>
                            <td data-label="Status">
                              <StatusBadge value={ticket.status} />
                            </td>
                            <td data-label="Priority">
                              <span className={`priority priority-${ticket.priority}`}>
                                <i />
                                {ticket.priority}
                              </span>
                            </td>
                            <td data-label={staffView ? 'Assigned to' : 'Service area'}>
                              {staffView ? (
                                ticket.assignedName ? (
                                  <span className="assignee">
                                    <span className="avatar tiny staff-avatar">
                                      {initials(ticket.assignedName)}
                                    </span>
                                    {ticket.assignedName.split(' ')[0]}
                                  </span>
                                ) : (
                                  <span className="muted">Unassigned</span>
                                )
                              ) : (
                                <span className={`category category-${ticket.category}`}>
                                  {categoryLabels[ticket.category]}
                                </span>
                              )}
                            </td>
                            <td data-label="Target date">
                              <div>
                                <span className={`due-date ${isOverdue(ticket) ? 'overdue' : ''}`}>
                                  {isOverdue(ticket) && <Clock3 size={14} />}
                                  {dateLabel(ticket.dueDate)}
                                </span>
                                {isOverdue(ticket) && (
                                  <small className="overdue-label">Past target</small>
                                )}
                              </div>
                            </td>
                            <td>
                              <button
                                className="icon-button row-open"
                                aria-label={`Open ${ticket.reference}`}
                                onClick={() => setSelected({ id: ticket.id })}
                              >
                                <ArrowUpRight size={18} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="queue-footer">
                  <span>
                    {loading
                      ? 'Updating requests…'
                      : page.total
                        ? `${(page.page - 1) * 20 + 1}–${Math.min(page.page * 20, page.total)} of ${page.total} requests`
                        : 'No requests to show'}
                  </span>
                  <div>
                    <button
                      className="icon-button"
                      disabled={page.page <= 1 || loading}
                      onClick={() => setPageNumber((n) => Math.max(1, n - 1))}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={17} />
                    </button>
                    <span>
                      Page {page.page} of {page.pages}
                    </span>
                    <button
                      className="icon-button"
                      disabled={page.page >= page.pages || loading}
                      onClick={() => setPageNumber((n) => n + 1)}
                      aria-label="Next page"
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              </section>
              {nav === 'overview' && (
                <section className="bottom-cards">
                  <div className="help-card">
                    <span className="mini-icon cream">
                      <Building2 size={22} />
                    </span>
                    <div>
                      <h3>A few details make a difference.</h3>
                      <p>Include the location and what you've already tried.</p>
                    </div>
                    <button
                      className="icon-button"
                      onClick={() => setNav('guide')}
                      aria-label="Read request guide"
                    >
                      <ArrowUpRight size={20} />
                    </button>
                  </div>
                  <div className="privacy-card">
                    <ShieldCheck size={23} />
                    <div>
                      <h3>
                        {staffView
                          ? 'The right channel for every update.'
                          : 'Your requests stay yours.'}
                      </h3>
                      <p>
                        {staffView
                          ? 'Public replies help students. Internal notes stay with staff.'
                          : 'Only you and the staff team can read your request.'}
                      </p>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}
          <footer className="workspace-footer">
            <span>
              CampusDesk <i />A better campus, together.
            </span>
            <span>Fictional campus · Portfolio demonstration</span>
          </footer>
        </main>
      </div>
      {create && (
        <NewRequest
          onClose={() => setCreate(false)}
          onCreated={(ticket) => {
            setCreate(false);
            setSelected({ id: ticket.id, initial: ticket });
            reload();
            setToast('Your request is in. We will keep you updated.');
          }}
        />
      )}
      {selected && (
        <RequestDetail
          key={selected.id}
          ticketId={selected.id}
          initial={selected.initial}
          user={user}
          staff={staff}
          onClose={() => setSelected(null)}
          onUpdated={reload}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          {toast}
          <button
            className="icon-button"
            onClick={() => setToast('')}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

function Guide({ staff }: { staff: boolean }) {
  return (
    <section className="guide">
      <span className="eyebrow">A CLEAR PATH TO HELP</span>
      <h1>Support, without the guesswork.</h1>
      <p className="guide-intro">A good request gives the right people a clear starting point.</p>
      <div className="guide-grid">
        {[
          {
            title: 'Choose the right area',
            icon: Building2,
            text: 'Facilities handles rooms and equipment. IT support handles accounts and connectivity. Student affairs handles campus documents and administrative questions.',
          },
          {
            title: 'Be specific',
            icon: MessageSquare,
            text: 'Share the location, what went wrong, and what you have already tried. Keep passwords and unnecessary personal details out of your message.',
          },
          {
            title: 'Follow the updates',
            icon: Bell,
            text: 'New → Triaged → In progress → Resolved → Closed. Staff can move a request back when more work is needed. A closed request must be reopened before another reply.',
          },
          {
            title: staff ? 'Keep notes in the right place' : 'A date to work toward',
            icon: staff ? LockKeyhole : Clock3,
            text: staff
              ? 'Public replies are visible to the student. Internal notes are visible only to staff. Check the selected channel before posting.'
              : 'Initial target dates are 2, 5 or 7 calendar days for high, normal or low priority. These are demo planning targets, not a service guarantee.',
          },
        ].map((item, index) => (
          <article key={item.title}>
            <span className="guide-number">0{index + 1}</span>
            <item.icon size={27} />
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null),
    [error, setError] = useState('');
  async function load() {
    setError('');
    try {
      const result = await api<Session>('/session');
      setCsrf(result.csrfToken);
      setSession(result);
    } catch (error) {
      setError(errorText(error));
    }
  }
  useEffect(() => {
    void load();
  }, []);
  if (error)
    return (
      <main className="startup">
        <Brand />
        <h1>Let's reconnect.</h1>
        <p role="alert">{error}</p>
        <button className="button primary" onClick={load}>
          Try again
        </button>
      </main>
    );
  if (!session)
    return (
      <main className="startup">
        <Brand />
        <p>Opening your campus workspace…</p>
      </main>
    );
  return session.user ? (
    <Workspace
      key={session.user.id}
      session={session as Session & { user: User }}
      onLogout={() => {
        setCsrf(null);
        setSession({ user: null, csrfToken: null });
      }}
    />
  ) : (
    <Login onLogin={setSession} />
  );
}
