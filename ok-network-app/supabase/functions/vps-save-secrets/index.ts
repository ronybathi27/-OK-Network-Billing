
import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  const headers = {
    ...corsHeaders,
    'Content-Type': 'application/json',
  }

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers })
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers },
    )
  }

  try {
    const authHeader = req.headers.get('Authorization')

    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers },
      )
    }

    const url = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const userClient = createClient(url, anonKey, {
      global: {
        headers: { Authorization: authHeader },
      },
    })

    const { data: userData, error: authError } =
      await userClient.auth.getUser()

    if (authError || !userData.user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication' }),
        { status: 401, headers },
      )
    }

    const { data: profile, error: profileError } =
      await userClient
        .from('user_profiles')
        .select('role, is_active')
        .eq('id', userData.user.id)
        .single()

    if (
      profileError ||
      profile?.role !== 'super_admin' ||
      profile?.is_active !== true
    ) {
      return new Response(
        JSON.stringify({ error: 'Super Admin access required' }),
        { status: 403, headers },
      )
    }

    const body = await req.json()
    const vpnPassword = body.vpn_password
    const ipsecSecret = body.ipsec_secret

    if (
      typeof vpnPassword !== 'string' ||
      !vpnPassword.trim() ||
      typeof ipsecSecret !== 'string' ||
      !ipsecSecret.trim()
    ) {
      return new Response(
        JSON.stringify({ error: 'Both secrets are required' }),
        { status: 400, headers },
      )
    }

    const adminClient = createClient(url, serviceKey)

    const vpnResult = await adminClient.rpc(
      'store_vps_secret',
      {
        secret_value: vpnPassword,
        secret_name: `ok-network-vpn-password-${crypto.randomUUID()}`,
      },
    )

    if (vpnResult.error) {
      return new Response(
        JSON.stringify({ error: 'VPN password storage failed' }),
        { status: 500, headers },
      )
    }

    const ipsecResult = await adminClient.rpc(
      'store_vps_secret',
      {
        secret_value: ipsecSecret,
        secret_name: `ok-network-ipsec-secret-${crypto.randomUUID()}`,
      },
    )

    if (ipsecResult.error) {
      return new Response(
        JSON.stringify({ error: 'IPsec secret storage failed' }),
        { status: 500, headers },
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Secrets stored securely in Vault',
        vpn_secret_id: vpnResult.data,
        ipsec_secret_id: ipsecResult.data,
      }),
      { status: 200, headers },
    )
  } catch {
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers },
    )
  }
})
