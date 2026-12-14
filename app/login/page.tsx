'use client'

import { useState } from 'react'
import { supabase } from '../supabase'
import { useRouter } from 'next/navigation'

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

 const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault()
  setLoading(true)
  setError('')

  const { error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  })

  if (error) {
    setError(error.message)
    setLoading(false)
  } else {
    // ننتظر 1 ثانية عشان الجلسة تتحفظ في الكوكيز
    setTimeout(() => {
      router.push('/')
      router.refresh()
    }, 1000)
  }
}

  return (
    <main className="min-h-screen bg-orange-50 p-4 flex items-center justify-center" dir="rtl">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border-t-4 border-orange-500">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">تسجيل الدخول - MH Kitchen</h1>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-gray-700 mb-1 font-semibold">الإيميل</label>
            <input
              type="email"
              required
              dir="ltr"
              className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50 text-gray-900"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1 font-semibold">الباسورد</label>
            <input
              type="password"
              required
              dir="ltr"
              className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50 text-gray-900"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-red-500 text-center font-semibold text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-orange-500 text-white font-bold py-3 rounded-lg hover:bg-orange-600 transition text-lg shadow-md disabled:bg-gray-400"
          >
            {loading ? 'جاري الدخول...' : 'دخول'}
          </button>
        </form>
      </div>
    </main>
  )
}