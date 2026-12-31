import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { state } = await req.json().catch(() => ({}));

    // A random value from src/lib/kiteLogin.ts, checked when Kite sends the person back
    if (typeof state !== 'string' || !/^[A-Za-z0-9-]{16,64}$/.test(state)) {
      return new Response(JSON.stringify({ error: 'A login state is required. Refresh the page and try again.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate environment variables
    const kiteApiKey = Deno.env.get('KITE_API_KEY');
    
    console.log('Environment check:');
    console.log('- KITE_API_KEY:', !!kiteApiKey);
    
    if (!kiteApiKey) {
      console.error('Kite API key not configured');
      return new Response(JSON.stringify({ 
        error: 'Kite API key not configured',
        details: 'KITE_API_KEY environment variable is missing'
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // redirect_params is the only thing Kite passes back to the callback page
    // (https://kite.trade/docs/connect/v3/user/)
    const loginUrl = new URL('https://kite.zerodha.com/connect/login');
    loginUrl.search = new URLSearchParams({ v: '3', api_key: kiteApiKey, redirect_params: `state=${state}` }).toString();

    return new Response(JSON.stringify({ login_url: loginUrl.toString() }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Critical error in kite-login-url function:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorName = error instanceof Error ? error.name : 'Error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    if (errorStack) {
      console.error('Error stack:', errorStack);
    }
    
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      details: errorMessage,
      type: errorName,
      timestamp: new Date().toISOString()
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});