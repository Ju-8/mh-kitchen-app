'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Purchases() {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [loading, setLoading] = useState(false)
  const [purchases, setPurchases] = useState<any[]>([])
  const [formData, setFormData] = useState({
    item_name: '',
    quantity: '',
    price: '',
    purchase_date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    const checkRole = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const { data } = await supabase.from('user_roles').select('role').eq('id', user.id).single()
      if (data?.role !== 'admin' && data?.role !== 'purchasing') { router.push('/'); return }
      setIsAuthorized(true)
      fetchPurchases()
    }
    checkRole()
  }, [router])

  const fetchPurchases = async () => {
    const { data } = await supabase.from('purchases').select('*').order('created_at', { ascending: false })
    if (data) setPurchases(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.from('purchases').insert([{
      item_name: formData.item_name,
      quantity: formData.quantity,
      price: Number(formData.price),
      purchase_date: formData.purchase_date
    }])
    if (error) {
      alert('حدث خطأ: ' + error.message)
    } else {
      setFormData({ item_name: '', quantity: '', price: '', purchase_date: new Date().toISOString().split('T')[0] })
      fetchPurchases()
    }
    setLoading(false)
  }

  const handleDelete = async (id: number) => {
    if (confirm('هل أنت متأكد من حذف هذه المشترية؟')) {
      await supabase.from('purchases').delete().eq('id', id)
      fetchPurchases()
    }
  }

  if (!isAuthorized) return <p className="text-center p-10 text-lg font-bold">جاري التحقق...</p>

  return (
    <main className="min-h-screen bg-orange-50 p-4" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white p-4 rounded-lg shadow mb-6 flex justify-between items-center border-t-4 border-orange-500">
          <h1 className="text-2xl font-bold text-gray-800">سجل المشتريات</h1>
          <Link href="/" className="text-gray-500 hover:text-orange-500 font-semibold">رجوع للطلبات</Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow h-fit">
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">إضافة مشترية جديدة</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">اسم الغرض / المادة</label>
                <input type="text" required className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50"
                  value={formData.item_name} onChange={(e) => setFormData({...formData, item_name: e.target.value})} placeholder="مثال: طماطم، لحم، أرز..." />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">الكمية</label>
                <input type="text" className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50"
                  value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} placeholder="مثال: 5 كيلو" />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">السعر (د.ل)</label>
                <input type="number" required className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50"
                  value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">تاريخ المشترية</label>
                <input type="date" required className="w-full border p-3 rounded-lg focus:outline-orange-500 bg-gray-50"
                  value={formData.purchase_date} onChange={(e) => setFormData({...formData, purchase_date: e.target.value})} />
              </div>
              <button type="submit" disabled={loading}
                className="bg-orange-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-orange-600 transition mt-2 text-lg shadow-md">
                {loading ? 'جاري الحفظ...' : 'حفظ المشترية'}
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">المشتريات السابقة</h2>
            <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-2">
              {purchases.length === 0 && <p className="text-gray-500 text-center py-4">لا توجد مشتريات مسجلة.</p>}
              {purchases.map((p) => (
                <div key={p.id} className="border border-gray-200 p-3 rounded-lg flex justify-between items-center bg-gray-50">
                  <div>
                    <h3 className="font-bold text-gray-800">{p.item_name}</h3>
                    <p className="text-sm text-gray-500">{p.quantity} - {p.purchase_date}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-orange-600">{p.price} د.ل</span>
                    <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700 p-1">🗑️</button>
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