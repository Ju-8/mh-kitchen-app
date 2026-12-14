'use client'

import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { useRouter } from 'next/navigation'

export default function OrderCard({ order }: { order: any }) {
  const router = useRouter()
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    const getUserRole = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from('user_roles').select('role').eq('id', user.id).single()
        if (data) setUserRole(data.role)
      }
    }
    getUserRole()
  }, [])

  const handleDelete = async () => {
    if (confirm('هل أنت متأكد من حذف هذا الطلب؟')) {
      const { error } = await supabase.from('orders').delete().eq('id', order.id)
      if (error) {
        alert('حدث خطأ أثناء الحذف: ' + error.message)
      } else {
        router.refresh()
      }
    }
  }

  return (
    <div className="bg-white p-5 rounded-lg shadow border-r-4 border-orange-500 flex flex-col gap-3 relative">
      
      {/* زرار الحذف لأمك فقط */}
      {userRole === 'admin' && (
        <button onClick={handleDelete} className="absolute left-4 top-4 text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-full transition" title="حذف الطلب">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
        </button>
      )}

      <div className="flex justify-between items-center border-b pb-2 pl-10">
        <h2 className="text-xl font-bold text-gray-800">{order.customer_name}</h2>
        <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">
          {order.status}
        </span>
      </div>
      
      <div className="text-gray-700">
        <p className="font-medium text-lg">رقم الهاتف: <span dir="ltr">{order.phone}</span></p>
        <p className="mt-1">نوع الطلب: {order.order_type}</p>
        {order.delivery_date && (
          <p className="mt-1 font-semibold text-orange-600 bg-orange-50 inline-block px-2 py-1 rounded">
            تاريخ التسليم: {order.delivery_date}
          </p>
        )}
        {order.notes && <p className="text-gray-500 text-sm mt-1">ملاحظات: {order.notes}</p>}
      </div>
      
      <div className="mt-2 pt-3 border-t flex justify-between items-center">
        <span className="text-sm text-gray-400">{new Date(order.created_at).toLocaleDateString('ar-LY')}</span>
        <span className="font-bold text-xl text-orange-600">{order.total_price} د.ل</span>
      </div>
    </div>
  )
}