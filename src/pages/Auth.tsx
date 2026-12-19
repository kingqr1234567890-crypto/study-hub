import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { GraduationCap, Loader2 } from 'lucide-react';

const grades = [
  'أولى متوسط', 'ثانية متوسط', 'ثالثة متوسط',
  'أولى ثانوي', 'ثانية ثانوي', 'ثالثة ثانوي',
  'جامعة', 'أخرى',
];

export function Auth() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [grade, setGrade] = useState(grades[3]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('املأ الإيميل والباسورد');
      return;
    }
    if (password.length < 6) {
      setError('الباسورد لازم يكون 6 حروف على الأقل');
      return;
    }
    if (mode === 'signup' && !fullName.trim()) {
      setError('اكتب اسمك');
      return;
    }

    setLoading(true);
    try {
      const { error } =
        mode === 'login'
          ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
          : await supabase.auth.signUp({
              email: email.trim(),
              password,
              options: { data: { full_name: fullName.trim(), grade } },
            });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          setError('الإيميل أو الباسورد غلط');
        } else if (error.message.includes('already registered')) {
          setError('الإيميل ده مسجل قبل كده، سجل دخول');
        } else {
          setError('حصلت مشكلة، جرب تاني');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-primary';

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
            <GraduationCap size={28} />
          </div>
          <h1 className="text-2xl font-bold">StudyHub</h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'login' ? 'أهلًا بيك تاني 👋' : 'اعمل حسابك وابدأ نظم مذاكرتك'}
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
          <button
            onClick={() => { setMode('login'); setError(''); }}
            className={`rounded-xl py-2 font-semibold ${mode === 'login' ? 'bg-primary text-white' : 'text-slate-600'}`}
          >
            تسجيل الدخول
          </button>
          <button
            onClick={() => { setMode('signup'); setError(''); }}
            className={`rounded-xl py-2 font-semibold ${mode === 'signup' ? 'bg-primary text-white' : 'text-slate-600'}`}
          >
            حساب جديد
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && (
            <>
              <input
                className={inputClass}
                placeholder="الاسم بالكامل"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <select
                className={inputClass}
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              >
                {grades.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </>
          )}

          <input
            className={inputClass}
            type="email"
            dir="ltr"
            placeholder="example@mail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className={inputClass}
            type="password"
            dir="ltr"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3 font-bold text-white shadow-lg shadow-primary/30 transition hover:opacity-90 disabled:opacity-60"
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {mode === 'login' ? 'دخول' : 'إنشاء الحساب'}
          </button>
        </form>
      </div>
    </div>
  );
}
