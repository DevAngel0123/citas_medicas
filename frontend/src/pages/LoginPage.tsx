import { useState, type FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CalendarDays, Eye, EyeOff, Lock, Mail, Phone, User, ArrowRight, Stethoscope } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import clsx from 'clsx';

// ─── Feature list (left panel) ────────────────────────────────────────────────

const features = [
  { icon: CalendarDays, text: 'Gestión de citas en tiempo real' },
  { icon: Stethoscope,  text: 'Catálogo de médicos y especialidades' },
  { icon: Phone,        text: 'Notificaciones por WhatsApp' },
];

// ─── Input field ─────────────────────────────────────────────────────────────

function Field({
  label, type = 'text', value, onChange, placeholder, icon: Icon, error, autoComplete,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  icon: React.ElementType;
  error?: string;
  autoComplete?: string;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const inputType  = isPassword ? (show ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={clsx(
            'w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm text-gray-900 placeholder:text-gray-400',
            'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors',
            error ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300',
          )}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

// ─── Página ───────────────────────────────────────────────────────────────────

export function LoginPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login, register } = useAuth();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/';

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail]       = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regNombre,   setRegNombre]   = useState('');
  const [regEmail,    setRegEmail]    = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regTelefono, setRegTelefono] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearErrors = () => { setGlobalError(''); setFieldErrors({}); };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    clearErrors();
    const errs: Record<string, string> = {};
    if (!loginEmail)    errs.loginEmail    = 'Campo obligatorio';
    if (!loginPassword) errs.loginPassword = 'Campo obligatorio';
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }

    setLoading(true);
    try {
      await login(loginEmail, loginPassword);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Credenciales incorrectas';
      setGlobalError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    clearErrors();
    const errs: Record<string, string> = {};
    if (!regNombre)   errs.regNombre   = 'Campo obligatorio';
    if (!regEmail)    errs.regEmail    = 'Campo obligatorio';
    if (!regPassword) errs.regPassword = 'Campo obligatorio';
    if (regPassword.length < 6) errs.regPassword = 'Mínimo 6 caracteres';
    if (!regTelefono) errs.regTelefono = 'Campo obligatorio';
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }

    setLoading(true);
    try {
      await register({ nombre: regNombre, email: regEmail, password: regPassword, telefono: regTelefono });
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })
        ?.response?.data?.message ?? 'Error al crear la cuenta';
      setGlobalError(Array.isArray(msg) ? msg.join(', ') : String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Panel izquierdo (brand) ── */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-emerald-500 flex-col justify-between p-12">
        {/* Círculos decorativos */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-white/5 rounded-full" />
        <div className="absolute top-1/3 -right-24 w-80 h-80 bg-white/5 rounded-full" />
        <div className="absolute -bottom-20 left-1/4 w-64 h-64 bg-white/5 rounded-full" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
            <CalendarDays size={22} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-tight">MediCitas</p>
            <p className="text-white/60 text-xs">Sistema de Citas Médicas</p>
          </div>
        </div>

        {/* Copy central */}
        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="text-4xl font-extrabold text-white leading-tight">
              Gestiona tu agenda médica<br />
              <span className="text-emerald-200">de forma inteligente</span>
            </h1>
            <p className="text-white/70 mt-4 text-base leading-relaxed max-w-sm">
              Centraliza las citas, médicos y sedes de tu clínica en un solo lugar. Rápido, seguro y con notificaciones WhatsApp.
            </p>
          </div>

          <div className="space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon size={17} className="text-white" />
                </div>
                <p className="text-white/85 text-sm">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-white/40 text-xs">
          © 2026 QSC Soluciones — v1.0.0
        </p>
      </div>

      {/* ── Panel derecho (formulario) ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Logo mobile */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
              <CalendarDays size={18} className="text-white" />
            </div>
            <p className="text-lg font-bold text-gray-900">MediCitas</p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/60 p-8">
            {/* Tabs */}
            <div className="flex bg-gray-100 rounded-2xl p-1 mb-7">
              {(['login', 'register'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => { setTab(t); clearErrors(); }}
                  className={clsx(
                    'flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                    tab === t
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700',
                  )}
                >
                  {t === 'login' ? 'Iniciar sesión' : 'Registrarse'}
                </button>
              ))}
            </div>

            {/* Error global */}
            {globalError && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-5">
                <span className="mt-0.5 flex-shrink-0">⚠</span>
                <span>{globalError}</span>
              </div>
            )}

            {/* ── Login form ── */}
            {tab === 'login' && (
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="mb-1">
                  <h2 className="text-xl font-bold text-gray-900">Bienvenido de nuevo</h2>
                  <p className="text-sm text-gray-400 mt-0.5">Ingresa con tus credenciales</p>
                </div>

                <Field
                  label="Correo electrónico"
                  type="email"
                  value={loginEmail}
                  onChange={setLoginEmail}
                  placeholder="admin@medicitas.com"
                  icon={Mail}
                  error={fieldErrors.loginEmail}
                  autoComplete="email"
                />
                <Field
                  label="Contraseña"
                  type="password"
                  value={loginPassword}
                  onChange={setLoginPassword}
                  placeholder="••••••••"
                  icon={Lock}
                  error={fieldErrors.loginPassword}
                  autoComplete="current-password"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-primary-200"
                >
                  {loading ? (
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4A8 8 0 014 12z" />
                    </svg>
                  ) : (
                    <>Ingresar <ArrowRight size={16} /></>
                  )}
                </button>

                <p className="text-xs text-center text-gray-400 pt-1">
                  Demo: <span className="font-mono text-gray-600">admin@medicitas.com</span> / <span className="font-mono text-gray-600">admin123</span>
                </p>
              </form>
            )}

            {/* ── Register form ── */}
            {tab === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="mb-1">
                  <h2 className="text-xl font-bold text-gray-900">Crear cuenta</h2>
                  <p className="text-sm text-gray-400 mt-0.5">Completa tus datos para registrarte</p>
                </div>

                <Field
                  label="Nombre completo"
                  value={regNombre}
                  onChange={setRegNombre}
                  placeholder="Juan Pérez"
                  icon={User}
                  error={fieldErrors.regNombre}
                  autoComplete="name"
                />
                <Field
                  label="Correo electrónico"
                  type="email"
                  value={regEmail}
                  onChange={setRegEmail}
                  placeholder="juan@empresa.com"
                  icon={Mail}
                  error={fieldErrors.regEmail}
                  autoComplete="email"
                />
                <Field
                  label="Contraseña"
                  type="password"
                  value={regPassword}
                  onChange={setRegPassword}
                  placeholder="Mínimo 6 caracteres"
                  icon={Lock}
                  error={fieldErrors.regPassword}
                  autoComplete="new-password"
                />
                <Field
                  label="WhatsApp (con código de país)"
                  type="tel"
                  value={regTelefono}
                  onChange={setRegTelefono}
                  placeholder="573001234567"
                  icon={Phone}
                  error={fieldErrors.regTelefono}
                  autoComplete="tel"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-primary-200 mt-2"
                >
                  {loading ? (
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4A8 8 0 014 12z" />
                    </svg>
                  ) : (
                    <>Crear cuenta <ArrowRight size={16} /></>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
