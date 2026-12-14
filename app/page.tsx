'use client'

import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Link from 'next/link'
import Image from 'next/image'
import OrderCard from './OrderCard'
import { sendUpcomingOrderNotifications } from './actions'

export default function Home() {
  const [orders, setOrders] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [notifStatus, setNotifStatus] = useState('')
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from('user_roles').select('role').eq('id', user.id).single()
        if (data) setUserRole(data.role)
      }

      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
      if (error) setError(error.message)
      if (data) setOrders(data)
    }
    init()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const subscribeToPush = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      alert('جهازك لا يدعم الإشعارات.')
      return
    }
    try {
      const registration = await navigator.serviceWorker.register('/sw.js')
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        alert('تم رفض الإشعارات.')
        return
      }
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!)
      })
      await supabase.from('push_subscriptions').insert([{ subscription }])
      setNotifStatus('تم تفعيل الإشعارات بنجاح! ✅')
    } catch (err) {
      console.error(err)
      setNotifStatus('حدث خطأ أثناء التفعيل.')
    }
  }

  function urlBase64ToUint8Array(base64String: string) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4)
    const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/')
    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  const handleSendNotifications = async () => {
    const result = await sendUpcomingOrderNotifications()
    alert(result.message)
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const upcomingOrders = orders?.filter((order) => {
    if (!order.delivery_date) return false
    const deliveryDate = new Date(order.delivery_date)
    const diffTime = deliveryDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays >= 0 && diffDays <= 3
  }) || []

  return (
    <main className="min-h-screen bg-orange-50 p-3 md:p-6 text-gray-900" dir="rtl">
      <div className="max-w-4xl mx-auto">
        
        <div className="bg-white p-4 md:p-6 rounded-xl shadow-sm mb-6 flex flex-col md:flex-row justify-between items-center gap-4 border-t-4 border-orange-500">
          <div className="flex flex-col md:flex-row items-center gap-3 text-center md:text-right">
            <Image src="/logo.png" alt="MH Kitchen Logo" width={80} height={80} className="rounded-full shadow-sm" />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">طلبات شركة MH Kitchen</h1>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            {userRole === 'admin' && (
              <>
                <button onClick={subscribeToPush} className="bg-blue-600 text-white px-4 py-3 rounded-lg font-bold hover:bg-blue-700 transition text-sm md:text-base">
                  تفعيل الإشعارات 🔔
                </button>
                <button onClick={handleSendNotifications} className="bg-purple-600 text-white px-4 py-3 rounded-lg font-bold hover:bg-purple-700 transition text-sm md:text-base">
                  إرسال الإشعارات 📤
                </button>
              </>
            )}
            <button onClick={handleLogout} className="bg-gray-500 text-white px-4 py-3 rounded-lg font-bold hover:bg-gray-600 transition text-sm md:text-base">
              خروج
            </button>
          </div>
        </div>

        {notifStatus && <p className="text-center text-green-600 font-bold mb-4 bg-white p-2 rounded shadow-sm">{notifStatus}</p>}

        <div className="grid grid-cols-2 md:flex md:flex-wrap gap-2 justify-center mb-6">
          {userRole === 'admin' && (
            <>
              <Link href="/expenses" className="bg-red-600 text-white text-center px-4 py-3 rounded-lg font-bold hover:bg-red-700 transition shadow text-sm md:text-base">المصاريف</Link>
              <Link href="/reports" className="bg-green-600 text-white text-center px-4 py-3 rounded-lg font-bold hover:bg-green-700 transition shadow text-sm md:text-base">التقارير</Link>
              <Link href="/new" className="bg-orange-500 text-white text-center px-4 py-3 rounded-lg font-bold hover:bg-orange-600 transition shadow text-sm md:text-base">+ طلب جديد</Link>
            </>
          )}
          {(userRole === 'admin' || userRole === 'purchasing') && (
            <Link href="/purchases" className="bg-gray-700 text-white text-center px-4 py-3 rounded-lg font-bold hover:bg-gray-800 transition shadow text-sm md:text-base">المشتريات</Link>
          )}
        </div>

        {upcomingOrders.length > 0 && (
          <div className="bg-yellow-50 border-r-4 border-yellow-500 p-4 rounded-lg shadow-sm mb-6">
            <h2 className="text-lg md:text-xl font-bold text-yellow-800 mb-3 flex items-center gap-2">⚠️ تنبيه: طلبات مطلوبة قريباً</h2>
            <div className="grid gap-2">
              {upcomingOrders.map((order) => (
                <div key={order.id} className="bg-white p-3 rounded shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center border border-yellow-200 gap-2">
                  <div>
                    <span className="font-bold text-gray-800">{order.customer_name}</span>
                    <span className="text-gray-500 text-sm mr-2">- {order.order_type}</span>
                  </div>
                  <span className="font-bold text-red-600 bg-red-50 px-3 py-1 rounded">تاريخ التسليم: {order.delivery_date}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-4">
          {error && <p className="text-red-500 text-center bg-red-50 p-4 rounded">حدث خطأ: {error}</p>}
          {orders?.length === 0 && <p className="text-center text-gray-500 bg-white p-8 rounded-lg shadow-sm text-lg">لا توجد طلبات حالياً.</p>}
          {orders?.map((order) => <OrderCard key={order.id} order={order} />)}
        </div>

      </div>
    </main>
  )
}