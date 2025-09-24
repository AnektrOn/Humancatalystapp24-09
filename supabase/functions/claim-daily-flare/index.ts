import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RewardItem {
  id: string;
  item_type: string;
  value_string: string | null;
  value_integer: number | null;
  rarity: string;
  display_name: string;
  description: string | null;
  icon_url: string | null;
}

interface FlareClaimResponse {
  success: boolean;
  reward?: RewardItem;
  error?: string;
  nextClaimAvailable?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Get authorization header
    const authHeader = req.headers.get('authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing authorization header' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        }
      )
    }

    // Extract the token
    const token = authHeader.replace('Bearer ', '')
    
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    // Verify the JWT token and get user
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token)
    if (authError || !user) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid authentication token' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401,
        }
      )
    }

    // Check if user can claim daily flare
    const { data: canClaim, error: claimCheckError } = await supabaseClient
      .rpc('can_claim_daily_flare', { user_uuid: user.id })

    if (claimCheckError) {
      console.error('Error checking claim eligibility:', claimCheckError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to check claim eligibility' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    if (!canClaim) {
      // Get the next available claim time
      const { data: userProgress } = await supabaseClient
        .from('user_progress')
        .select('last_flare_claim')
        .eq('user_id', user.id)
        .single()

      let nextClaimAvailable = new Date()
      if (userProgress?.last_flare_claim) {
        nextClaimAvailable = new Date(new Date(userProgress.last_flare_claim).getTime() + 22 * 60 * 60 * 1000)
      }

      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Daily flare already claimed. Come back later!',
          nextClaimAvailable: nextClaimAvailable.toISOString()
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    // Get a random reward
    const { data: rewardId, error: rewardError } = await supabaseClient
      .rpc('get_random_reward')

    if (rewardError || !rewardId) {
      console.error('Error getting random reward:', rewardError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to generate reward' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    // Get the full reward item details
    const { data: rewardItem, error: rewardFetchError } = await supabaseClient
      .from('reward_items')
      .select('*')
      .eq('id', rewardId)
      .single()

    if (rewardFetchError || !rewardItem) {
      console.error('Error fetching reward item:', rewardFetchError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to fetch reward details' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    // Award the prize based on item type
    let awardError = null

    switch (rewardItem.item_type) {
      case 'XP':
        // Award XP
        const { error: xpError } = await supabaseClient
          .from('user_progress')
          .update({ 
            total_xp: supabaseClient.sql`total_xp + ${rewardItem.value_integer}`,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
        awardError = xpError
        break

      case 'XP_BOOST':
        // Activate XP boost
        const boostMultiplier = rewardItem.value_integer! / 100 // Convert percentage to decimal
        const boostDuration = rewardItem.display_name.includes('1h') ? 1 : 2 // Hours
        const expiresAt = new Date(Date.now() + boostDuration * 60 * 60 * 1000)
        
        const { error: boostError } = await supabaseClient
          .from('user_progress')
          .update({
            active_xp_boost_multiplier: boostMultiplier,
            xp_boost_expires_at: expiresAt.toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
        awardError = boostError
        break

      case 'STREAK_SHIELD':
        // Award streak shields
        const { error: shieldError } = await supabaseClient
          .from('user_progress')
          .update({
            streak_shields: supabaseClient.sql`streak_shields + ${rewardItem.value_integer}`,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
        awardError = shieldError
        break

      case 'COSMETIC':
        // Unlock cosmetic item
        const { error: cosmeticError } = await supabaseClient
          .from('user_cosmetics')
          .insert({
            user_id: user.id,
            item_id: rewardItem.id,
            unlocked_at: new Date().toISOString()
          })
        awardError = cosmeticError
        break

      case 'DATA_FRAGMENT':
        // Handle data fragments (will be implemented in Feature 1.2)
        console.log('Data fragment awarded:', rewardItem.display_name)
        break

      default:
        console.warn('Unknown reward type:', rewardItem.item_type)
    }

    if (awardError) {
      console.error('Error awarding prize:', awardError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to award prize' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    // Update last flare claim time
    const { error: updateError } = await supabaseClient
      .from('user_progress')
      .update({
        last_flare_claim: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user.id)

    if (updateError) {
      console.error('Error updating claim time:', updateError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to update claim time' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    // Calculate next claim time
    const nextClaimAvailable = new Date(Date.now() + 22 * 60 * 60 * 1000)

    // Return success response with reward
    const response: FlareClaimResponse = {
      success: true,
      reward: rewardItem,
      nextClaimAvailable: nextClaimAvailable.toISOString()
    }

    return new Response(
      JSON.stringify(response),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Unexpected error in claim-daily-flare:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Internal server error' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
