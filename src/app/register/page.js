'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { ArrowRight, Building2, Code2, Eye, EyeOff, LoaderCircle, LockKeyhole, ShieldCheck, Users } from 'lucide-react';

const roles = [
  ['student', 'Developer', Code2],
  ['reviewer', 'Reviewer', ShieldCheck],
  ['recruiter', 'Recruiter', Building2],
];

function RegisterForm() {
  const params = useSearchParams();
  const initial = ['student', 'reviewer', 'recruiter'].includes(params.get('role')) ? params.get('role') : 'student';
  const [role, setRole] = useState(initial);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompany] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInvite] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, companyName, password, role, inviteCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBusy(false);
      setError(data.error || 'Could not create account.');
      return;
    }
    const login = await signIn('credentials', { email, password, redirect: false });
    if (login?.error) {
      setBusy(false);
      setError('Account created. Please sign in.');
      return;
    }
    location.assign('/');
  }

  return (
    <main className="auth-page register-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand">
          <span className="brand-mark">HL</span>
          <b>HireLens<span>.</span></b>
        </Link>
        <div className="auth-eyebrow">CREATE YOUR ACCOUNT</div>
        <h1>Start with proof.</h1>
        <p className="auth-intro">Your role controls which workspace and actions are available.</p>
        <div className="role-tabs register-tabs" aria-label="Account type">
          {roles.map(([id, label, Icon]) => (
            <button type="button" className={role === id ? 'selected' : ''} key={id} onClick={() => setRole(id)}>
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
        <form onSubmit={submit}>
          <label>
            Full name
            <input required autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          </label>
          <label>
            Email address
            <input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" />
          </label>
          {role === 'recruiter' && (
            <label>
              Company
              <input required value={companyName} onChange={e => setCompany(e.target.value)} placeholder="Organization name" />
            </label>
          )}
          <label>
            Password
            <span className="password-box">
              <input
                required
                minLength={10}
                type={show ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 10 characters"
              />
              <button type="button" onClick={() => setShow(!show)} aria-label="Show password">
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>
          {role !== 'student' && (
            <label>
              Organization invitation code
              <input required autoComplete="off" value={inviteCode} onChange={e => setInvite(e.target.value)} placeholder="Provided by your organization" />
            </label>
          )}
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" disabled={busy}>
            {busy ? <LoaderCircle className="spin" size={16} /> : null}
            Create account <ArrowRight size={15} />
          </button>
        </form>
        <div className="role-note">
          <LockKeyhole size={15} />
          <span>Passwords are securely hashed. Reviewer and recruiter accounts require invitation codes configured by the platform owner.</span>
        </div>
        <p className="auth-switch">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </section>
      <aside className="auth-aside">
        <div className="auth-grid-mark" aria-hidden="true"><div /><div /><div /><div /></div>
        <div className="auth-aside-copy">
          <div className="auth-eyebrow">BUILD · VERIFY · GROW</div>
          <h2>A technical identity<br />you can stand behind.</h2>
          <p>Connect your public repositories and turn completed engineering work into independently reviewed credentials.</p>
          <div className="auth-proof">
            <span><ShieldCheck size={15} /> Verified evidence</span>
            <span><Users size={15} /> Expert review</span>
            <span><Code2 size={15} /> Public repository review</span>
          </div>
        </div>
        <div className="auth-aside-foot">HIRELENS <span>·</span> PRIVATE BY DEFAULT</div>
      </aside>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<main className="auth-loading"><LoaderCircle className="spin" size={18} /> Loading registration…</main>}>
      <RegisterForm />
    </Suspense>
  );
}
