'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function NewOrder() {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    order_type: 'توصيل',
    total_price: '',
    notes: '',
    delivery_date: ''
  })

  useEffect(() => {
    const checkRole = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const { data } = await supabase.from('user_roles').select('role').eq('id', user.id).single()
      if (data?.role !== 'admin') { router.push('/'); return }
      setIsAuthorized(true)
    }
    checkRole()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.from('orders').insert([{
      customer_name: formData.customer_name,
      phone: formData.phone,
      order_type: formData.order_type,
      total_price: Number(formData.total_price),
      notes: formData.notes,
      status: 'جديد',
      delivery_date: formData.delivery_date || null
    }])
    if (error) {
      alert('حدث خطأ: ' + error.message)
    } else {
      router.push('/')
    }
    setLoading(false)
  }

  if (!isAuthorized) return <p className="text-center p-10 text-lg font-bold">جاري التحقق...</p>

  return (
    <main className="min-h-screen bg-orange-50 p-4" dir="rtl">
      <div className="max-w-lg mx-auto bg-white p-6 rounded-lg shadow mt-10 border-t-4 border-orange-500">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">إضافة طلب جديد</h1>
          <Link href="/" className="text-gray-500 hover:text-orange-500 font-semibold">رجوع</Link>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-gray-700 mb-1 font-semibold">اسم الزبون</label>
            <input type="text" required className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50 text-lg"
              value={formData.customer_name} onChange={(e) => setFormData({...formData, customer_name: e.target.value})} />
          </div>
          <div>
            <label className="block text-gray-700 mb-1 font-semibold">رقم الهاتف</label>
            <input type="text" className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50 text-lg"
              value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
          </div>
          <div>
            <label className="block text-gray-700 mb-1 font-semibold">تاريخ الحجز / التسليم</label>
            <input type="date" required className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50 text-lg text-gray-700"
              value={formData.delivery_date} onChange={(e) => setFormData({...formData, delivery_date: e.target.value})} />
          </div>
          <div>
            <label className="block text-gray-700 mb-1 font-semibold">نوع الطلب</label>
            <select className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50 text-lg"
              value={formData.order_type} onChange={(e) => setFormData({...formData, order_type: e.target.value})}>
              <option value="توصيل">توصيل</option>
              <option value="استلام">استلام</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-700 mb-1 font-semibold">السعر الإجمالي (د.ل)</label>
            <input type="number" required className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50 text-lg"
              value={formData.total_price} onChange={(e) => setFormData({...formData, total_price: e.target.value})} />
          </div>
          <div>
            <label className="block text-gray-700 mb-1 font-semibold">ملاحظات (اختياري)</label>
            <textarea className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50 text-lg h-24"
              value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} />
          </div>
          <button type="submit" disabled={loading}
            className="bg-orange-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-orange-600 transition mt-2 disabled:bg-gray-400 text-xl shadow-md">
            {loading ? 'جاري الحفظ...' : 'حفظ الطلب'}
          </button>
        </form>
      </div>
    </main>
  )
}