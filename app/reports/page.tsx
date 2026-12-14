'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Reports() {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [orders, setOrders] = useState<any[]>([])
  const [purchases, setPurchases] = useState<any[]>([])
  const [dailyExpenses, setDailyExpenses] = useState<any[]>([])
  const [fixedExpenses, setFixedExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // حماية الصفحة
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

  useEffect(() => {
    if (!isAuthorized) return
    async function fetchData() {
      setLoading(true)
      const { data: ordersData } = await supabase.from('orders').select('*').eq('delivery_date', selectedDate)
      const { data: purchasesData } = await supabase.from('purchases').select('*').eq('purchase_date', selectedDate)
      const { data: dailyData } = await supabase.from('expenses').select('*').eq('expense_date', selectedDate).eq('expense_type', 'يومي')
      const { data: fixedData } = await supabase.from('expenses').select('*').eq('expense_type', 'ثابت')

      if (ordersData) setOrders(ordersData)
      if (purchasesData) setPurchases(purchasesData)
      if (dailyData) setDailyExpenses(dailyData)
      if (fixedData) setFixedExpenses(fixedData)
      setLoading(false)
    }
    fetchData()
  }, [selectedDate, isAuthorized])

  const totalSales = orders.reduce((sum, order) => sum + Number(order.total_price), 0)
  const totalPurchases = purchases.reduce((sum, p) => sum + Number(p.price), 0)
  const totalDailyExpenses = dailyExpenses.reduce((sum, e) => sum + Number(e.amount), 0)
  const monthlyFixedTotal = fixedExpenses.reduce((sum, e) => sum + Number(e.amount), 0)
  const dailyFixedCost = monthlyFixedTotal / 30
  const netProfit = totalSales - (totalPurchases + totalDailyExpenses + dailyFixedCost)

  if (!isAuthorized) return <p className="text-center p-10 text-lg font-bold">جاري التحقق...</p>

  return (
    <main className="min-h-screen bg-orange-50 p-4" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white p-4 rounded-lg shadow mb-6 flex flex-col md:flex-row justify-between items-center gap-4 border-t-4 border-green-600">
          <h1 className="text-2xl font-bold text-gray-800">التقارير المالية (الميزانية)</h1>
          <Link href="/" className="bg-gray-700 text-white px-4 py-2 rounded-lg font-bold hover:bg-gray-800 transition">رجوع للرئيسية</Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow mb-6 flex items-center gap-4">
          <label className="font-bold text-lg text-gray-700">اختر اليوم:</label>
          <input type="date" className="border p-2 rounded-lg text-lg font-semibold focus:outline-green-500"
            value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
        </div>

        {loading ? (
          <p className="text-center text-gray-500 text-xl font-bold">جاري الحساب...</p>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-white p-5 rounded-lg shadow border-r-4 border-blue-500">
                <h2 className="text-gray-500 font-bold mb-1 text-sm">المبيعات</h2>
                <p className="text-2xl font-bold text-blue-600">{totalSales} <span className="text-sm">د.ل</span></p>
              </div>
              <div className="bg-white p-5 rounded-lg shadow border-r-4 border-orange-500">
                <h2 className="text-gray-500 font-bold mb-1 text-sm">المشتريات (راس المال)</h2>
                <p className="text-2xl font-bold text-orange-600">{totalPurchases} <span className="text-sm">د.ل</span></p>
              </div>
              <div className="bg-white p-5 rounded-lg shadow border-r-4 border-red-500">
                <h2 className="text-gray-500 font-bold mb-1 text-sm">المصاريف (يومي + ثابت)</h2>
                <p className="text-2xl font-bold text-red-600">{totalDailyExpenses + dailyFixedCost} <span className="text-sm">د.ل</span></p>
                <p className="text-xs text-gray-400 mt-1">منها {dailyFixedCost.toFixed(0)} د.ل إيجار</p>
              </div>
              <div className={`bg-white p-5 rounded-lg shadow border-r-4 ${netProfit >= 0 ? 'border-green-500' : 'border-red-500'}`}>
                <h2 className="text-gray-500 font-bold mb-1 text-sm">صافي المكسب</h2>
                <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {netProfit.toFixed(0)} <span className="text-sm">د.ل</span>
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">مشتريات اليوم</h2>
                {purchases.length === 0 ? <p className="text-gray-500">لا توجد مشتريات.</p> : (
                  <ul className="flex flex-col gap-2">
                    {purchases.map(p => (
                      <li key={p.id} className="flex justify-between border-b pb-1 text-gray-700 text-sm">
                        <span>{p.item_name} ({p.quantity})</span>
                        <span className="font-bold">{p.price} د.ل</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">مصاريف اليوم (عاملات وغيرها)</h2>
                {dailyExpenses.length === 0 ? <p className="text-gray-500">لا توجد مصاريف يومية.</p> : (
                  <ul className="flex flex-col gap-2">
                    {dailyExpenses.map(e => (
                      <li key={e.id} className="flex justify-between border-b pb-1 text-gray-700 text-sm">
                        <span>{e.expense_name}</span>
                        <span className="font-bold">{e.amount} د.ل</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}