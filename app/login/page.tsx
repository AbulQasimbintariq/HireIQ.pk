'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function Login() {
    const [email, setEmail] = useState('')
    const router = useRouter()

    const signIn = async () => {
        const { error } = await supabase.auth.signInWithOtp({ email })
        if (error) alert(error.message)
        else alert('Check your email for magic link!')
    }

    return (
        <div className= "flex min-h-screen items-center justify-center bg-gray-50" >
        <div className="w-full max-w-sm p-8 bg-white rounded-xl shadow" >
            <h1 className="text-2xl font-bold mb-4" > HireIQ.pk </h1>
                < input
    type = "email"
    placeholder = "your@email.com"
    value = { email }
    onChange = {(e) => setEmail(e.target.value)
}
className = "w-full p-2 border rounded mb-3"
    />
    <button onClick={ signIn } className = "w-full bg-black text-white p-2 rounded" >
        Send Magic Link
            </button>
            </div>
            </div>
  )
}