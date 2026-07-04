'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

type ScoreResult = {
    ats_score: number
    missing_keywords: string[]
    improvements: string[]
    summary: string
}

export default function Dashboard() {
    const [file, setFile] = useState<File | null>(null)
    const [jobUrl, setJobUrl] = useState('')
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<ScoreResult | null>(null)

    const handleScore = async () => {
        if (!file || !jobUrl) return alert('PDF + Job URL dono do')
        setLoading(true)
        setResult(null)
        const formData = new FormData()
        formData.append('file', file)
        formData.append('jobDesc', jobUrl)

        const res = await fetch('/api/score', { method: 'POST', body: formData })
        const data = await res.json()
        setLoading(false)

        if (data.error) return alert(data.error)
        setResult(data)
    }

    const scoreColor = result?.ats_score && result.ats_score > 80 ? 'text-green-600' : result?.ats_score && result.ats_score > 60 ? 'text-yellow-600' : 'text-red-600'

    return (
        <div className= "max-w-3xl mx-auto p-8" >
        <div className="flex justify-between items-center mb-6" >
            <h1 className="text-3xl font-bold" > HireIQ.pk </h1>
                < button onClick = {() => supabase.auth.signOut()
} className = "text-sm underline" > Logout </button>
    </div>

    < div className = "space-y-4 bg-white p-6 rounded-xl shadow mb-6" >
        <input type="file" accept = ".pdf" onChange = {(e) => setFile(e.target.files?.[0] || null)} className = "w-full p-2 border rounded" />
            <textarea placeholder="Paste Job Description here..." value = { jobUrl } onChange = {(e) => setJobUrl(e.target.value)} className = "w-full p-2 border rounded h-32" />
                <button onClick={ handleScore } disabled = { loading } className = "w-full bg-black text-white p-3 rounded font-semibold disabled:opacity-50" >
                    { loading? 'Scoring...': 'Score My CV' }
                    </button>
                    </div>

{
    result && (
        <div className="bg-white p-6 rounded-xl shadow space-y-4" >
            <div className="flex items-center gap-4" >
                <h2 className={ `text-5xl font-bold ${ scoreColor }` }> { result.ats_score } / 100 </h2>
                    < p className = "text-gray-600" > { result.summary } </p>
                        </div>

                        < div >
                        <h3 className="font-semibold mb-2" > Missing Keywords: </h3>
                            < div className = "flex flex-wrap gap-2" >
                                { result.missing_keywords.map(k => <span key={ k } className = "bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm" > { k } </span>) }
                                </div>
                                </div>

                                < div >
                                <h3 className="font-semibold mb-2" > Improvements: </h3>
                                    < ul className = "list-disc pl-5 space-y-1 text-gray-700" >
                                        { result.improvements.map((i, idx) => <li key={ idx } > { i } </li>) }
                                        </ul>
                                        </div>
                                        </div>
      )
}
</div>
  )
}