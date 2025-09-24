import { supabase } from '@/integrations/supabase/client';

export interface BeaconStatus {
  current_level: number;
  visual_state_json: any;
  total_investment: number;
  next_upgrade_requirements: any;
  next_upgrade_title: string | null;
  next_upgrade_description: string | null;
  can_upgrade: boolean;
  upgrades_available: number;
}

export interface BeaconUpgradeResult {
  success: boolean;
  message: string;
  new_level: number;
  visual_upgrades: any;
}

/**
 * Service for managing user beacon projects
 */
export class BeaconService {
  /**
   * Get user's current beacon status
   */
  static async getBeaconStatus(): Promise<BeaconStatus | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase.rpc('get_user_beacon_status', {
        user_uuid: user.id
      });

      if (error) {
        console.error('Error fetching beacon status:', error);
        // Return default beacon state
        return {
          current_level: 1,
          visual_state_json: { core: 'basic_crystal', orbitals: 0, aura: 'none', size_multiplier: 1.0 },
          total_investment: 0,
          next_upgrade_requirements: null,
          next_upgrade_title: null,
          next_upgrade_description: null,
          can_upgrade: false,
          upgrades_available: 0
        };
      }

      return data && data.length > 0 ? data[0] : null;
    } catch (error) {
      console.error('Error getting beacon status:', error);
      return null;
    }
  }

  /**
   * Upgrade the user's beacon
   */
  static async upgradeBeacon(): Promise<BeaconUpgradeResult> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase.rpc('upgrade_beacon', {
        user_uuid: user.id
      });

      if (error) {
        console.error('Error upgrading beacon:', error);
        return {
          success: false,
          message: 'Failed to upgrade beacon. Please try again.',
          new_level: 0,
          visual_upgrades: {}
        };
      }

      return data && data.length > 0 ? data[0] : {
        success: false,
        message: 'No upgrade result returned',
        new_level: 0,
        visual_upgrades: {}
      };
    } catch (error) {
      console.error('Error upgrading beacon:', error);
      return {
        success: false,
        message: 'An error occurred while upgrading your beacon.',
        new_level: 0,
        visual_upgrades: {}
      };
    }
  }

  /**
   * Get visual configuration for a beacon level
   */
  static getBeaconVisualConfig(visualState: any, level: number) {
    const config = {
      core: visualState.core || 'basic_crystal',
      orbitals: visualState.orbitals || 0,
      aura: visualState.aura || 'none',
      sizeMultiplier: visualState.size_multiplier || 1.0,
      level: level
    };

    return {
      ...config,
      coreColor: this.getCoreColor(config.core),
      auraColor: this.getAuraColor(config.aura),
      orbitalColor: this.getOrbitalColor(level),
      pulseSpeed: this.getPulseSpeed(level),
      glowIntensity: this.getGlowIntensity(level)
    };
  }

  /**
   * Get core color based on type
   */
  private static getCoreColor(coreType: string): string {
    switch (coreType) {
      case 'basic_crystal': return '#60a5fa'; // Blue
      case 'pulsing_crystal': return '#3b82f6'; // Deeper blue
      case 'refined_crystal': return '#8b5cf6'; // Purple
      case 'prismatic_crystal': return 'linear-gradient(45deg, #f59e0b, #ef4444, #8b5cf6, #10b981)'; // Rainbow
      case 'conduit_crystal': return '#06b6d4'; // Cyan
      case 'ascended_crystal': return '#f59e0b'; // Gold
      case 'stellar_core': return '#fbbf24'; // Bright gold
      case 'transcendent_nexus': return '#a855f7'; // Deep purple
      case 'omniscient_singularity': return '#ffffff'; // White
      default: return '#60a5fa';
    }
  }

  /**
   * Get aura color based on type
   */
  private static getAuraColor(auraType: string): string {
    switch (auraType) {
      case 'none': return 'transparent';
      case 'faint_glow': return 'rgba(96, 165, 250, 0.3)';
      case 'blue_shimmer': return 'rgba(59, 130, 246, 0.4)';
      case 'golden_radiance': return 'rgba(245, 158, 11, 0.5)';
      case 'cosmic_storm': return 'rgba(168, 85, 247, 0.6)';
      case 'reality_storm': return 'rgba(255, 255, 255, 0.8)';
      default: return 'transparent';
    }
  }

  /**
   * Get orbital color based on level
   */
  private static getOrbitalColor(level: number): string {
    if (level < 10) return '#60a5fa'; // Blue
    if (level < 20) return '#8b5cf6'; // Purple
    if (level < 30) return '#f59e0b'; // Gold
    if (level < 40) return '#ef4444'; // Red
    return '#ffffff'; // White
  }

  /**
   * Get pulse speed based on level
   */
  private static getPulseSpeed(level: number): string {
    if (level < 5) return '3s';
    if (level < 15) return '2.5s';
    if (level < 25) return '2s';
    if (level < 35) return '1.5s';
    return '1s';
  }

  /**
   * Get glow intensity based on level
   */
  private static getGlowIntensity(level: number): number {
    return Math.min(0.3 + (level * 0.02), 1.0);
  }

  /**
   * Format requirement text for display
   */
  static formatRequirements(requirements: any): string[] {
    if (!requirements) return [];
    
    const formatted: string[] = [];
    
    for (const [key, value] of Object.entries(requirements)) {
      switch (key) {
        case 'spark_fragments':
          formatted.push(`${value} Spark Fragments ⚡`);
          break;
        case 'insight_fragments':
          formatted.push(`${value} Insight Fragments 🔮`);
          break;
        case 'transformation_fragments':
          formatted.push(`${value} Transformation Fragments 💎`);
          break;
        case 'transcendence_shards':
          formatted.push(`${value} Transcendence Shards 💠`);
          break;
        case 'knowledge_crystals':
          formatted.push(`${value} Knowledge Crystals 🔹`);
          break;
        case 'wisdom_orbs':
          formatted.push(`${value} Wisdom Orbs 🌟`);
          break;
        case 'xp_investment':
          formatted.push(`${value} XP Investment`);
          break;
        default:
          formatted.push(`${value} ${key.replace('_', ' ')}`);
      }
    }
    
    return formatted;
  }

  /**
   * Get milestone description for level
   */
  static getMilestoneInfo(level: number) {
    if (level >= 50) return { title: 'The Human Catalyst', color: '#ffffff', description: 'Ultimate mastery achieved' };
    if (level >= 45) return { title: 'Reality Weaver', color: '#a855f7', description: 'Master of reality itself' };
    if (level >= 40) return { title: 'Universal Catalyst', color: '#f59e0b', description: 'Universe-changing power' };
    if (level >= 35) return { title: 'Dimensional Sovereign', color: '#ef4444', description: 'Ruler of dimensions' };
    if (level >= 30) return { title: 'Cosmic Architect', color: '#8b5cf6', description: 'Architect of reality' };
    if (level >= 25) return { title: 'Third Ascension', color: '#06b6d4', description: 'Reality mastery' };
    if (level >= 20) return { title: 'Second Ascension', color: '#10b981', description: 'Transcendent power' };
    if (level >= 15) return { title: 'Dimensional Gateway', color: '#f59e0b', description: 'Portal master' };
    if (level >= 10) return { title: 'First Ascension', color: '#8b5cf6', description: 'Major transformation' };
    if (level >= 5) return { title: 'Dual Harmony', color: '#60a5fa', description: 'Orbital harmony' };
    return { title: 'Awakening Crystal', color: '#94a3b8', description: 'Beginning the journey' };
  }
}
