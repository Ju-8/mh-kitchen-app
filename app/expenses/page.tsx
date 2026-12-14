'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Expenses() {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [loading, setLoading] = useState(false)
  const [expenses, setExpenses] = useState<any[]>([])
  const [formData, setFormData] = useState({
    expense_name: '',
    amount: '',
    expense_type: 'يومي',
    expense_date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    const checkRole = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const { data } = await supabase.from('user_roles').select('role').eq('id', user.id).single()
      if (data?.role !== 'admin') { router.push('/'); return }
      setIsAuthorized(true)
      fetchExpenses()
    }
    checkRole()
  }, [router])

  const fetchExpenses = async () => {
    const { data } = await supabase.from('expenses').select('*').order('created_at', { ascending: false })
    if (data) setExpenses(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.from('expenses').insert([{
      expense_name: formData.expense_name,
      amount: Number(formData.amount),
      expense_type: formData.expense_type,
      expense_date: formData.expense_date
    }])
    if (error) {
      alert('حدث خطأ: ' + error.message)
    } else {
      setFormData({ expense_name: '', amount: '', expense_type: 'يومي', expense_date: new Date().toISOString().split('T')[0] })
      fetchExpenses()
    }
    setLoading(false)
  }

  const handleDelete = async (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذا المصروف؟')) {
      await supabase.from('expenses').delete().eq('id', id)
      fetchExpenses()
    }
  }

  if (!isAuthorized) return <p className="text-center p-10 text-lg font-bold">جاري التحقق...</p>

  return (
    <main className="min-h-screen bg-orange-50 p-4" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white p-4 rounded-lg shadow mb-6 flex justify-between items-center border-t-4 border-red-500">
          <h1 className="text-2xl font-bold text-gray-800">سجل المصاريف</h1>
          <Link href="/" className="text-gray-500 hover:text-orange-500 font-semibold">رجوع للرئيسية</Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow h-fit">
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">إضافة مصروف جديد</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">اسم المصروف</label>
                <input type="text" required className="w-full border p-3 rounded-lg focus:outline-red-500 bg-gray-50"
                  value={formData.expense_name} onChange={(e) => setFormData({...formData, expense_name: e.target.value})} placeholder="مثال: إيجار، أجرة عاملات..." />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">المبلغ (د.ل)</label>
                <input type="number" required className="w-full border p-3 rounded-lg focus:outline-red-500 bg-gray-50"
                  value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">نوع المصروف</label>
                <select className="w-full border p-3 rounded-lg focus:outline-red-500 bg-gray-50"
                  value={formData.expense_type} onChange={(e) => setFormData({...formData, expense_type: e.target.value})}>
                  <option value="يومي">يومي (متغير)</option>
                  <option value="ثابت">شهري (ثابت)</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">التاريخ</label>
                <input type="date" required className="w-full border p-3 rounded-lg focus:outline-red-500 bg-gray-50"
                  value={formData.expense_date} onChange={(e) => setFormData({...formData, expense_date: e.target.value})} />
              </div>
              <button type="submit" disabled={loading}
                className="bg-red-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-600 transition mt-2 text-lg shadow-md">
                {loading ? 'جاري الحفظ...' : 'حفظ المصروف'}
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">المصاريف السابقة</h2>
            <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-2">
              {expenses.length === 0 && <p className="text-gray-500 text-center py-4">لا توجد مصاريف مسجلة.</p>}
              {expenses.map((e) => (
                <div key={e.id} className="border border-gray-200 p-3 rounded-lg flex justify-between items-center bg-gray-50">
                  <div>
                    <h3 className="font-bold text-gray-800">{e.expense_name} <span className={`text-xs px-2 py-1 rounded-full ${e.expense_type === 'ثابت' ? 'bg-purple-100 text-purple-700' : 'bg-yellow-100 text-yellow-700'}`}>{e.expense_type}</span></h3>
                    <p className="text-sm text-gray-500">{e.expense_date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-red-600">{e.amount} د.ل</span>
                    <button onClick={() => handleDelete(e.id)} className="text-red-500 hover:text-red-700 p-1">🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}