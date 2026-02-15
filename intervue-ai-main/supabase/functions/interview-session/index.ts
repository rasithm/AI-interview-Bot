import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.0'

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get user from JWT token
    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token)

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const { method } = req
    const body = method !== 'GET' ? await req.json() : null

    switch (method) {
      case 'POST':
        if (body.type === 'chat') {
          // Handle AI chat message
          const { message, session_id } = body

          try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${openAIApiKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                model: 'gpt-4.1-2025-04-14',
                messages: [
                  { 
                    role: 'system', 
                    content: 'You are Sarah, an AI interviewer conducting technical interviews. Be professional, encouraging, and ask relevant coding questions. Keep responses concise and focused on the interview process.' 
                  },
                  { role: 'user', content: message }
                ],
                max_tokens: 150,
                temperature: 0.7,
              }),
            });

            const aiResponse = await response.json();
            const aiMessage = aiResponse.choices[0].message.content;

            return new Response(
              JSON.stringify({ message: aiMessage }),
              { 
                status: 200, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
              }
            )
          } catch (error) {
            console.error('OpenAI API error:', error)
            return new Response(
              JSON.stringify({ error: 'Failed to get AI response' }),
              { 
                status: 500, 
                headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
              }
            )
          }
        }

        // Create new interview session
        const { company_id, position } = body

        const { data: session, error: sessionError } = await supabaseClient
          .from('interview_sessions')
          .insert({
            user_id: user.id,
            company_id,
            position: position || 'Software Engineer',
            status: 'in_progress',
            started_at: new Date().toISOString(),
          })
          .select()
          .single()

        if (sessionError) {
          console.error('Session creation error:', sessionError)
          return new Response(
            JSON.stringify({ error: 'Failed to create session' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          )
        }

        return new Response(
          JSON.stringify({ session }),
          { 
            status: 200, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )

      case 'PUT':
        // Update interview session (complete it)
        const { session_id, overall_score, technical_score, communication_score, problem_solving_score, feedback, recommendations } = body

        // First update the session status
        const { error: updateError } = await supabaseClient
          .from('interview_sessions')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
          })
          .eq('id', session_id)
          .eq('user_id', user.id)

        if (updateError) {
          console.error('Session update error:', updateError)
          return new Response(
            JSON.stringify({ error: 'Failed to update session' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          )
        }

        // Then create the results
        const { data: result, error: resultError } = await supabaseClient
          .from('interview_results')
          .insert({
            session_id,
            overall_score: overall_score || Math.floor(Math.random() * 30) + 70, // Random score 70-100
            technical_score: technical_score || Math.floor(Math.random() * 30) + 70,
            communication_score: communication_score || Math.floor(Math.random() * 30) + 70,
            problem_solving_score: problem_solving_score || Math.floor(Math.random() * 30) + 70,
            feedback_text: feedback || 'Great performance! You demonstrated strong problem-solving skills and clear communication.',
            recommendations: recommendations || 'Continue practicing system design and review advanced data structures.',
          })
          .select()
          .single()

        if (resultError) {
          console.error('Result creation error:', resultError)
          return new Response(
            JSON.stringify({ error: 'Failed to create results' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          )
        }

        return new Response(
          JSON.stringify({ result }),
          { 
            status: 200, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )

      case 'GET':
        // Get user's interview sessions
        const { data: sessions, error: fetchError } = await supabaseClient
          .from('interview_sessions')
          .select(`
            *,
            companies (name, industry),
            interview_results (*)
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (fetchError) {
          console.error('Fetch sessions error:', fetchError)
          return new Response(
            JSON.stringify({ error: 'Failed to fetch sessions' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          )
        }

        return new Response(
          JSON.stringify({ sessions }),
          { 
            status: 200, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )

      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { 
            status: 405, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
    }

  } catch (error) {
    console.error('Function error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})