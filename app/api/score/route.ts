import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import pdf from 'pdf-parse'
import { createClient } from '@supabase/supabase-js'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(req: Request) {
    try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

        const formData = await req.formData()
        const file = formData.get('file') as File
        const jobDesc = formData.get('jobDesc') as string

        if (!file || !jobDesc) return NextResponse.json({ error: 'Missing file or jobDesc' }, { status: 400 })

        // 1. PDF -> Text
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)
        const pdfData = await pdf(buffer)
        const cvText = pdfData.text.slice(0, 8000) // Gemini limit

        // 2. Gemini Prompt = ATS Recruiter
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
        const prompt = `
    Act as a Senior Tech Recruiter for Google, Careem, 10x.
    CV Text: """${cvText}"""
    Job Description: """${jobDesc}"""
    
    Return ONLY valid JSON: 
    {
      "ats_score": number 0-100,
      "missing_keywords": ["string"],
      "improvements": ["string"],
      "summary": "2 line feedback"
    }
    Be strict. Score low if keywords missing.
    `

        const result = await model.generateContent(prompt)
        const jsonText = result.response.text().replace(/json|/g, '').trim()
        const feedback = JSON.parse(jsonText)

        // 3. Save to Supabase
        const { error } = await supabase.from('resumes').insert({
            user_id: user.id,
            file_name: file.name,
            ats_score: feedback.ats_score,
            feedback: feedback
        })
        if (error) throw error

        return NextResponse.json(feedback)
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 })
    }
}