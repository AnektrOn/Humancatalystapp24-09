export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          rarity: string | null
          title: string
          unlock_criteria: Json | null
          xp_reward: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          rarity?: string | null
          title: string
          unlock_criteria?: Json | null
          xp_reward?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          rarity?: string | null
          title?: string
          unlock_criteria?: Json | null
          xp_reward?: number | null
        }
        Relationships: []
      }
      ai_conversations: {
        Row: {
          context: Json | null
          created_at: string | null
          feedback_rating: number | null
          id: string
          message: string
          response: string
          user_id: string | null
        }
        Insert: {
          context?: Json | null
          created_at?: string | null
          feedback_rating?: number | null
          id?: string
          message: string
          response: string
          user_id?: string | null
        }
        Update: {
          context?: Json | null
          created_at?: string | null
          feedback_rating?: number | null
          id?: string
          message?: string
          response?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_participants: {
        Row: {
          challenge_id: string
          completed: boolean | null
          completed_at: string | null
          id: string
          joined_at: string | null
          progress: number | null
          user_id: string
        }
        Insert: {
          challenge_id: string
          completed?: boolean | null
          completed_at?: string | null
          id?: string
          joined_at?: string | null
          progress?: number | null
          user_id: string
        }
        Update: {
          challenge_id?: string
          completed?: boolean | null
          completed_at?: string | null
          id?: string
          joined_at?: string | null
          progress?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_participants_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          created_at: string | null
          description: string | null
          difficulty: string | null
          end_date: string | null
          id: string
          is_active: boolean | null
          participant_count: number | null
          start_date: string | null
          title: string
          xp_reward: number | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          difficulty?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          participant_count?: number | null
          start_date?: string | null
          title: string
          xp_reward?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          difficulty?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          participant_count?: number | null
          start_date?: string | null
          title?: string
          xp_reward?: number | null
        }
        Relationships: []
      }
      chapters: {
        Row: {
          completed: boolean | null
          course_id: string
          created_at: string | null
          description: string | null
          id: string
          order_index: number
          title: string
          updated_at: string | null
        }
        Insert: {
          completed?: boolean | null
          course_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          order_index: number
          title: string
          updated_at?: string | null
        }
        Update: {
          completed?: boolean | null
          course_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          order_index?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chapters_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          post_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          post_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          post_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      constellation_families: {
        Row: {
          alias: string
          color: string | null
          created_at: string | null
          description: string | null
          id: string
          level: string
          name: string
        }
        Insert: {
          alias: string
          color?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          level: string
          name: string
        }
        Update: {
          alias?: string
          color?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          level?: string
          name?: string
        }
        Relationships: []
      }
      constellations: {
        Row: {
          alias: string
          color: string | null
          created_at: string | null
          description: string | null
          family_id: string | null
          id: string
          name: string
        }
        Insert: {
          alias: string
          color?: string | null
          created_at?: string | null
          description?: string | null
          family_id?: string | null
          id?: string
          name: string
        }
        Update: {
          alias?: string
          color?: string | null
          created_at?: string | null
          description?: string | null
          family_id?: string | null
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "constellations_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "constellation_families"
            referencedColumns: ["id"]
          },
        ]
      }
      course_content: {
        Row: {
          attached_to_chapter: number
          attached_to_course: number
          core_concepts_1: string | null
          core_concepts_1_def: string | null
          core_concepts_2: string | null
          core_concepts_2_def: string | null
          created_at: string | null
          id: number
          key_takeaways_1: string | null
          key_takeaways_2: string | null
          key_terms_1: string | null
          key_terms_1_def: string | null
          key_terms_2: string | null
          key_terms_2_def: string | null
          lesson_id: string
          lesson_title: string
          synthesis: string | null
          the_hook: string | null
          updated_at: string | null
        }
        Insert: {
          attached_to_chapter: number
          attached_to_course: number
          core_concepts_1?: string | null
          core_concepts_1_def?: string | null
          core_concepts_2?: string | null
          core_concepts_2_def?: string | null
          created_at?: string | null
          id?: number
          key_takeaways_1?: string | null
          key_takeaways_2?: string | null
          key_terms_1?: string | null
          key_terms_1_def?: string | null
          key_terms_2?: string | null
          key_terms_2_def?: string | null
          lesson_id: string
          lesson_title: string
          synthesis?: string | null
          the_hook?: string | null
          updated_at?: string | null
        }
        Update: {
          attached_to_chapter?: number
          attached_to_course?: number
          core_concepts_1?: string | null
          core_concepts_1_def?: string | null
          core_concepts_2?: string | null
          core_concepts_2_def?: string | null
          created_at?: string | null
          id?: number
          key_takeaways_1?: string | null
          key_takeaways_2?: string | null
          key_terms_1?: string | null
          key_terms_1_def?: string | null
          key_terms_2?: string | null
          key_terms_2_def?: string | null
          lesson_id?: string
          lesson_title?: string
          synthesis?: string | null
          the_hook?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      course_structure: {
        Row: {
          chapter_count: number
          chapter_title_1: string | null
          chapter_title_2: string | null
          chapter_title_3: string | null
          chapter_title_4: string | null
          chapter_title_5: string | null
          course_id: number
          created_at: string | null
          id: number
          lesson_1_1: string | null
          lesson_1_2: string | null
          lesson_1_3: string | null
          lesson_1_4: string | null
          lesson_2_1: string | null
          lesson_2_2: string | null
          lesson_2_3: string | null
          lesson_2_4: string | null
          lesson_3_1: string | null
          lesson_3_2: string | null
          lesson_3_3: string | null
          lesson_3_4: string | null
          lesson_4_1: string | null
          lesson_4_2: string | null
          lesson_4_3: string | null
          lesson_4_4: string | null
          lesson_5_1: string | null
          lesson_5_2: string | null
          lesson_5_3: string | null
          lesson_5_4: string | null
          updated_at: string | null
        }
        Insert: {
          chapter_count: number
          chapter_title_1?: string | null
          chapter_title_2?: string | null
          chapter_title_3?: string | null
          chapter_title_4?: string | null
          chapter_title_5?: string | null
          course_id: number
          created_at?: string | null
          id?: number
          lesson_1_1?: string | null
          lesson_1_2?: string | null
          lesson_1_3?: string | null
          lesson_1_4?: string | null
          lesson_2_1?: string | null
          lesson_2_2?: string | null
          lesson_2_3?: string | null
          lesson_2_4?: string | null
          lesson_3_1?: string | null
          lesson_3_2?: string | null
          lesson_3_3?: string | null
          lesson_3_4?: string | null
          lesson_4_1?: string | null
          lesson_4_2?: string | null
          lesson_4_3?: string | null
          lesson_4_4?: string | null
          lesson_5_1?: string | null
          lesson_5_2?: string | null
          lesson_5_3?: string | null
          lesson_5_4?: string | null
          updated_at?: string | null
        }
        Update: {
          chapter_count?: number
          chapter_title_1?: string | null
          chapter_title_2?: string | null
          chapter_title_3?: string | null
          chapter_title_4?: string | null
          chapter_title_5?: string | null
          course_id?: number
          created_at?: string | null
          id?: number
          lesson_1_1?: string | null
          lesson_1_2?: string | null
          lesson_1_3?: string | null
          lesson_1_4?: string | null
          lesson_2_1?: string | null
          lesson_2_2?: string | null
          lesson_2_3?: string | null
          lesson_2_4?: string | null
          lesson_3_1?: string | null
          lesson_3_2?: string | null
          lesson_3_3?: string | null
          lesson_3_4?: string | null
          lesson_4_1?: string | null
          lesson_4_2?: string | null
          lesson_4_3?: string | null
          lesson_4_4?: string | null
          lesson_5_1?: string | null
          lesson_5_2?: string | null
          lesson_5_3?: string | null
          lesson_5_4?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      courses: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          created_at: string | null
          description: string | null
          difficulty: string | null
          duration_hours: number | null
          id: string
          instructor: string | null
          is_published: boolean | null
          order_index: number | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
          xp_reward: number | null
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          difficulty?: string | null
          duration_hours?: number | null
          id?: string
          instructor?: string | null
          is_published?: boolean | null
          order_index?: number | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
          xp_reward?: number | null
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          difficulty?: string | null
          duration_hours?: number | null
          id?: string
          instructor?: string | null
          is_published?: boolean | null
          order_index?: number | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
          xp_reward?: number | null
        }
        Relationships: []
      }
      courses_metadata: {
        Row: {
          course_description: string | null
          course_id: number
          course_title: string
          created_at: string | null
          difficulty_level: string | null
          duration_hours: number | null
          id: number
          master_skill_linked: string | null
          masterschool: string
          school_name: string
          stats_linked: string | null
          status: string | null
          teacher_id: string | null
          topic: string | null
          updated_at: string | null
          xp_threshold: number | null
        }
        Insert: {
          course_description?: string | null
          course_id: number
          course_title: string
          created_at?: string | null
          difficulty_level?: string | null
          duration_hours?: number | null
          id?: number
          master_skill_linked?: string | null
          masterschool: string
          school_name: string
          stats_linked?: string | null
          status?: string | null
          teacher_id?: string | null
          topic?: string | null
          updated_at?: string | null
          xp_threshold?: number | null
        }
        Update: {
          course_description?: string | null
          course_id?: number
          course_title?: string
          created_at?: string | null
          difficulty_level?: string | null
          duration_hours?: number | null
          id?: number
          master_skill_linked?: string | null
          masterschool?: string
          school_name?: string
          stats_linked?: string | null
          status?: string | null
          teacher_id?: string | null
          topic?: string | null
          updated_at?: string | null
          xp_threshold?: number | null
        }
        Relationships: []
      }
      dashboard_states: {
        Row: {
          background_image_url: string | null
          created_at: string
          grid_visible: boolean
          id: string
          sidebar_open: boolean
          updated_at: string
          user_id: string
          widgets: Json
        }
        Insert: {
          background_image_url?: string | null
          created_at?: string
          grid_visible?: boolean
          id?: string
          sidebar_open?: boolean
          updated_at?: string
          user_id: string
          widgets?: Json
        }
        Update: {
          background_image_url?: string | null
          created_at?: string
          grid_visible?: boolean
          id?: string
          sidebar_open?: boolean
          updated_at?: string
          user_id?: string
          widgets?: Json
        }
        Relationships: []
      }
      deep_work_sessions: {
        Row: {
          created_at: string | null
          distraction_level: number | null
          duration_minutes: number
          energy_after: number | null
          energy_before: number | null
          flow_state_achieved: boolean | null
          focus_area: string | null
          id: string
          notes: string | null
          user_id: string | null
          xp_earned: number | null
        }
        Insert: {
          created_at?: string | null
          distraction_level?: number | null
          duration_minutes: number
          energy_after?: number | null
          energy_before?: number | null
          flow_state_achieved?: boolean | null
          focus_area?: string | null
          id?: string
          notes?: string | null
          user_id?: string | null
          xp_earned?: number | null
        }
        Update: {
          created_at?: string | null
          distraction_level?: number | null
          duration_minutes?: number
          energy_after?: number | null
          energy_before?: number | null
          flow_state_achieved?: boolean | null
          focus_area?: string | null
          id?: string
          notes?: string | null
          user_id?: string | null
          xp_earned?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "deep_work_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      friend_requests: {
        Row: {
          id: string
          message: string | null
          receiver_id: string | null
          sender_id: string | null
          sent_at: string | null
          status: string | null
        }
        Insert: {
          id?: string
          message?: string | null
          receiver_id?: string | null
          sender_id?: string | null
          sent_at?: string | null
          status?: string | null
        }
        Update: {
          id?: string
          message?: string | null
          receiver_id?: string | null
          sender_id?: string | null
          sent_at?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "friend_requests_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friend_requests_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      friends: {
        Row: {
          accepted_at: string | null
          created_at: string | null
          friend_id: string
          id: string
          status: string | null
          user_id: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string | null
          friend_id: string
          id?: string
          status?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string | null
          friend_id?: string
          id?: string
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      group_activity: {
        Row: {
          activity_type: string
          content: string | null
          created_at: string | null
          group_id: string
          id: string
          user_id: string
        }
        Insert: {
          activity_type: string
          content?: string | null
          created_at?: string | null
          group_id: string
          id?: string
          user_id: string
        }
        Update: {
          activity_type?: string
          content?: string | null
          created_at?: string | null
          group_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_activity_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string | null
          role: string | null
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          joined_at?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          avatar_url: string | null
          banner_url: string | null
          category: string | null
          created_at: string | null
          created_by: string
          description: string | null
          id: string
          is_private: boolean | null
          level: number | null
          max_members: number | null
          member_count: number | null
          name: string
          privacy: string | null
          rules: string[] | null
          tags: string[] | null
          type: string | null
          updated_at: string | null
          xp_reward: number | null
        }
        Insert: {
          avatar_url?: string | null
          banner_url?: string | null
          category?: string | null
          created_at?: string | null
          created_by: string
          description?: string | null
          id?: string
          is_private?: boolean | null
          level?: number | null
          max_members?: number | null
          member_count?: number | null
          name: string
          privacy?: string | null
          rules?: string[] | null
          tags?: string[] | null
          type?: string | null
          updated_at?: string | null
          xp_reward?: number | null
        }
        Update: {
          avatar_url?: string | null
          banner_url?: string | null
          category?: string | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          id?: string
          is_private?: boolean | null
          level?: number | null
          max_members?: number | null
          member_count?: number | null
          name?: string
          privacy?: string | null
          rules?: string[] | null
          tags?: string[] | null
          type?: string | null
          updated_at?: string | null
          xp_reward?: number | null
        }
        Relationships: []
      }
      habit_logs: {
        Row: {
          completed: boolean | null
          count: number | null
          date: string
          habit_id: string
          id: string
          logged_at: string | null
          notes: string | null
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          count?: number | null
          date: string
          habit_id: string
          id?: string
          logged_at?: string | null
          notes?: string | null
          user_id: string
        }
        Update: {
          completed?: boolean | null
          count?: number | null
          date?: string
          habit_id?: string
          id?: string
          logged_at?: string | null
          notes?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          category: string | null
          color: string | null
          created_at: string | null
          custom_days: number[] | null
          description: string | null
          frequency: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          streak_count: number | null
          target_count: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category?: string | null
          color?: string | null
          created_at?: string | null
          custom_days?: number[] | null
          description?: string | null
          frequency?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          streak_count?: number | null
          target_count?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string | null
          color?: string | null
          created_at?: string | null
          custom_days?: number[] | null
          description?: string | null
          frequency?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          streak_count?: number | null
          target_count?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          ai_feedback: string | null
          alignment_insights: string | null
          content: string
          created_at: string | null
          id: string
          mood_after: number | null
          mood_before: number | null
          suggested_actions: string[] | null
          tags: string[] | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          ai_feedback?: string | null
          alignment_insights?: string | null
          content: string
          created_at?: string | null
          id?: string
          mood_after?: number | null
          mood_before?: number | null
          suggested_actions?: string[] | null
          tags?: string[] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          ai_feedback?: string | null
          alignment_insights?: string | null
          content?: string
          created_at?: string | null
          id?: string
          mood_after?: number | null
          mood_before?: number | null
          suggested_actions?: string[] | null
          tags?: string[] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          chapter_id: string | null
          completed: boolean | null
          content: string | null
          course_id: string
          created_at: string | null
          duration_minutes: number | null
          id: string
          order_index: number
          title: string
          updated_at: string | null
          video_url: string | null
          xp_reward: number | null
        }
        Insert: {
          chapter_id?: string | null
          completed?: boolean | null
          content?: string | null
          course_id: string
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          order_index: number
          title: string
          updated_at?: string | null
          video_url?: string | null
          xp_reward?: number | null
        }
        Update: {
          chapter_id?: string | null
          completed?: boolean | null
          content?: string | null
          course_id?: string
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          order_index?: number
          title?: string
          updated_at?: string | null
          video_url?: string | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string | null
          id: string
          message: string
          metadata: Json | null
          read: boolean | null
          title: string
          type: string | null
          user_id: string | null
        }
        Insert: {
          action_url?: string | null
          created_at?: string | null
          id?: string
          message: string
          metadata?: Json | null
          read?: boolean | null
          title: string
          type?: string | null
          user_id?: string | null
        }
        Update: {
          action_url?: string | null
          created_at?: string | null
          id?: string
          message?: string
          metadata?: Json | null
          read?: boolean | null
          title?: string
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      post_likes: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          comments_count: number | null
          content: string
          created_at: string | null
          excerpt: string | null
          featured: boolean | null
          id: string
          image_url: string | null
          is_public: boolean | null
          is_published: boolean | null
          likes_count: number | null
          post_type: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
          user_id: string
          video_url: string | null
        }
        Insert: {
          comments_count?: number | null
          content: string
          created_at?: string | null
          excerpt?: string | null
          featured?: boolean | null
          id?: string
          image_url?: string | null
          is_public?: boolean | null
          is_published?: boolean | null
          likes_count?: number | null
          post_type?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          user_id: string
          video_url?: string | null
        }
        Update: {
          comments_count?: number | null
          content?: string
          created_at?: string | null
          excerpt?: string | null
          featured?: boolean | null
          id?: string
          image_url?: string | null
          is_public?: boolean | null
          is_published?: boolean | null
          likes_count?: number | null
          post_type?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          display_name: string | null
          email: string | null
          first_name: string | null
          id: string
          is_active: boolean | null
          last_login_date: string | null
          last_name: string | null
          last_seen: string | null
          level: number | null
          location: string | null
          phone: string | null
          points: number | null
          preferences: Json | null
          role: string | null
          streak_count: number | null
          tier: string | null
          total_xp: number | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          email?: string | null
          first_name?: string | null
          id: string
          is_active?: boolean | null
          last_login_date?: string | null
          last_name?: string | null
          last_seen?: string | null
          level?: number | null
          location?: string | null
          phone?: string | null
          points?: number | null
          preferences?: Json | null
          role?: string | null
          streak_count?: number | null
          tier?: string | null
          total_xp?: number | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          display_name?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          is_active?: boolean | null
          last_login_date?: string | null
          last_name?: string | null
          last_seen?: string | null
          level?: number | null
          location?: string | null
          phone?: string | null
          points?: number | null
          preferences?: Json | null
          role?: string | null
          streak_count?: number | null
          tier?: string | null
          total_xp?: number | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      quiz_attempts: {
        Row: {
          answers: Json
          completed_at: string | null
          id: string
          quiz_id: string
          score: number
          time_taken_minutes: number | null
          user_id: string
        }
        Insert: {
          answers: Json
          completed_at?: string | null
          id?: string
          quiz_id: string
          score: number
          time_taken_minutes?: number | null
          user_id: string
        }
        Update: {
          answers?: Json
          completed_at?: string | null
          id?: string
          quiz_id?: string
          score?: number
          time_taken_minutes?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          correct_answer: string
          created_at: string | null
          explanation: string | null
          id: string
          options: Json
          points: number | null
          question: string
        }
        Insert: {
          correct_answer: string
          created_at?: string | null
          explanation?: string | null
          id?: string
          options: Json
          points?: number | null
          question: string
        }
        Update: {
          correct_answer?: string
          created_at?: string | null
          explanation?: string | null
          id?: string
          options?: Json
          points?: number | null
          question?: string
        }
        Relationships: []
      }
      quizzes: {
        Row: {
          completed: boolean | null
          created_at: string | null
          description: string | null
          id: string
          lesson_id: string
          passing_score: number | null
          questions: string[] | null
          score: number | null
          time_limit_minutes: number | null
          title: string
          updated_at: string | null
          xp_reward: number | null
        }
        Insert: {
          completed?: boolean | null
          created_at?: string | null
          description?: string | null
          id?: string
          lesson_id: string
          passing_score?: number | null
          questions?: string[] | null
          score?: number | null
          time_limit_minutes?: number | null
          title: string
          updated_at?: string | null
          xp_reward?: number | null
        }
        Update: {
          completed?: boolean | null
          created_at?: string | null
          description?: string | null
          id?: string
          lesson_id?: string
          passing_score?: number | null
          questions?: string[] | null
          score?: number | null
          time_limit_minutes?: number | null
          title?: string
          updated_at?: string | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          file_url: string | null
          id: string
          is_external: boolean | null
          resource_type: string | null
          title: string
          updated_at: string | null
          url: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          is_external?: boolean | null
          resource_type?: string | null
          title: string
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          is_external?: boolean | null
          resource_type?: string | null
          title?: string
          updated_at?: string | null
          url?: string | null
        }
        Relationships: []
      }
      subtasks: {
        Row: {
          completed: boolean | null
          created_at: string | null
          id: string
          order_index: number | null
          task_id: string | null
          title: string
          xp_reward: number | null
        }
        Insert: {
          completed?: boolean | null
          created_at?: string | null
          id?: string
          order_index?: number | null
          task_id?: string | null
          title: string
          xp_reward?: number | null
        }
        Update: {
          completed?: boolean | null
          created_at?: string | null
          id?: string
          order_index?: number | null
          task_id?: string | null
          title?: string
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "subtasks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_attachments: {
        Row: {
          created_at: string | null
          file_size: number | null
          id: string
          name: string
          task_id: string | null
          type: string
          url: string
        }
        Insert: {
          created_at?: string | null
          file_size?: number | null
          id?: string
          name: string
          task_id?: string | null
          type?: string
          url: string
        }
        Update: {
          created_at?: string | null
          file_size?: number | null
          id?: string
          name?: string
          task_id?: string | null
          type?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_attachments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          alignment_score: number | null
          category: string | null
          completed_at: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          energy_cost: number | null
          estimated_time: number | null
          id: string
          priority: number | null
          status: string | null
          suggested_by_ai: boolean | null
          tags: string[] | null
          title: string
          updated_at: string | null
          user_id: string | null
          xp_reward: number | null
        }
        Insert: {
          alignment_score?: number | null
          category?: string | null
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          energy_cost?: number | null
          estimated_time?: number | null
          id?: string
          priority?: number | null
          status?: string | null
          suggested_by_ai?: boolean | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          user_id?: string | null
          xp_reward?: number | null
        }
        Update: {
          alignment_score?: number | null
          category?: string | null
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          energy_cost?: number | null
          estimated_time?: number | null
          id?: string
          priority?: number | null
          status?: string | null
          suggested_by_ai?: boolean | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          user_id?: string | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      toolbox_items: {
        Row: {
          author: string | null
          category: string | null
          content: string | null
          created_at: string | null
          description: string | null
          download_url: string | null
          downloads: number | null
          id: string
          is_premium: boolean | null
          rating: number | null
          tags: string[] | null
          title: string
          updated_at: string | null
          video_url: string | null
        }
        Insert: {
          author?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          download_url?: string | null
          downloads?: number | null
          id?: string
          is_premium?: boolean | null
          rating?: number | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          video_url?: string | null
        }
        Update: {
          author?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          download_url?: string | null
          downloads?: number | null
          id?: string
          is_premium?: boolean | null
          rating?: number | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          video_url?: string | null
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          achievement_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_progress: {
        Row: {
          chapters_completed: string[] | null
          courses_completed: string[] | null
          id: string
          last_activity_date: string | null
          lessons_completed: string[] | null
          quizzes_completed: string[] | null
          total_xp: number | null
          user_id: string
        }
        Insert: {
          chapters_completed?: string[] | null
          courses_completed?: string[] | null
          id?: string
          last_activity_date?: string | null
          lessons_completed?: string[] | null
          quizzes_completed?: string[] | null
          total_xp?: number | null
          user_id: string
        }
        Update: {
          chapters_completed?: string[] | null
          courses_completed?: string[] | null
          id?: string
          last_activity_date?: string | null
          lessons_completed?: string[] | null
          quizzes_completed?: string[] | null
          total_xp?: number | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          alignment_score: number | null
          birth_date: string | null
          birth_latitude: number | null
          birth_longitude: number | null
          birth_place: string | null
          birth_time: string | null
          created_at: string | null
          current_projects: string | null
          email: string
          energy: string | null
          expression_number: number | null
          first_name: string | null
          id: string
          last_name: string | null
          level: number | null
          life_goals: string | null
          life_path_number: number | null
          mentor_avatar: string | null
          mentor_name: string | null
          mentor_personality: Json | null
          moon_sign: string | null
          natal_chart: Json | null
          rising_sign: string | null
          soul_name: string | null
          soul_urge_number: number | null
          spiritual_interests: string[] | null
          sun_sign: string | null
          updated_at: string | null
          xp: number | null
        }
        Insert: {
          alignment_score?: number | null
          birth_date?: string | null
          birth_latitude?: number | null
          birth_longitude?: number | null
          birth_place?: string | null
          birth_time?: string | null
          created_at?: string | null
          current_projects?: string | null
          email: string
          energy?: string | null
          expression_number?: number | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          level?: number | null
          life_goals?: string | null
          life_path_number?: number | null
          mentor_avatar?: string | null
          mentor_name?: string | null
          mentor_personality?: Json | null
          moon_sign?: string | null
          natal_chart?: Json | null
          rising_sign?: string | null
          soul_name?: string | null
          soul_urge_number?: number | null
          spiritual_interests?: string[] | null
          sun_sign?: string | null
          updated_at?: string | null
          xp?: number | null
        }
        Update: {
          alignment_score?: number | null
          birth_date?: string | null
          birth_latitude?: number | null
          birth_longitude?: number | null
          birth_place?: string | null
          birth_time?: string | null
          created_at?: string | null
          current_projects?: string | null
          email?: string
          energy?: string | null
          expression_number?: number | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          level?: number | null
          life_goals?: string | null
          life_path_number?: number | null
          mentor_avatar?: string | null
          mentor_name?: string | null
          mentor_personality?: Json | null
          moon_sign?: string | null
          natal_chart?: Json | null
          rising_sign?: string | null
          soul_name?: string | null
          soul_urge_number?: number | null
          spiritual_interests?: string[] | null
          sun_sign?: string | null
          updated_at?: string | null
          xp?: number | null
        }
        Relationships: []
      }
      video_post_completions: {
        Row: {
          completed_at: string | null
          id: string
          user_id: string | null
          video_post_id: string | null
          watch_time_seconds: number | null
        }
        Insert: {
          completed_at?: string | null
          id?: string
          user_id?: string | null
          video_post_id?: string | null
          watch_time_seconds?: number | null
        }
        Update: {
          completed_at?: string | null
          id?: string
          user_id?: string | null
          video_post_id?: string | null
          watch_time_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "video_post_completions_video_post_id_fkey"
            columns: ["video_post_id"]
            isOneToOne: false
            referencedRelation: "video_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      video_posts: {
        Row: {
          constellation_alias: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          difficulty: string | null
          duration: number | null
          family_alias: string | null
          id: string
          is_published: boolean | null
          language: string | null
          notes: string | null
          scheduled_date: string | null
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
          xp_reward: number | null
          youtube_id: string | null
          youtube_url: string | null
        }
        Insert: {
          constellation_alias?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          difficulty?: string | null
          duration?: number | null
          family_alias?: string | null
          id?: string
          is_published?: boolean | null
          language?: string | null
          notes?: string | null
          scheduled_date?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
          xp_reward?: number | null
          youtube_id?: string | null
          youtube_url?: string | null
        }
        Update: {
          constellation_alias?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          difficulty?: string | null
          duration?: number | null
          family_alias?: string | null
          id?: string
          is_published?: boolean | null
          language?: string | null
          notes?: string | null
          scheduled_date?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
          xp_reward?: number | null
          youtube_id?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      wellbeing_entries: {
        Row: {
          created_at: string | null
          date: string
          energy_level: number | null
          id: string
          mood_rating: number | null
          notes: string | null
          sleep_hours: number | null
          stress_level: number | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          date: string
          energy_level?: number | null
          id?: string
          mood_rating?: number | null
          notes?: string | null
          sleep_hours?: number | null
          stress_level?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          date?: string
          energy_level?: number | null
          id?: string
          mood_rating?: number | null
          notes?: string | null
          sleep_hours?: number | null
          stress_level?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      wellbeing_logs: {
        Row: {
          date: string
          energy_level: number | null
          id: string
          logged_at: string | null
          mood_rating: number | null
          notes: string | null
          sleep_hours: number | null
          stress_level: number | null
          user_id: string
        }
        Insert: {
          date: string
          energy_level?: number | null
          id?: string
          logged_at?: string | null
          mood_rating?: number | null
          notes?: string | null
          sleep_hours?: number | null
          stress_level?: number | null
          user_id: string
        }
        Update: {
          date?: string
          energy_level?: number | null
          id?: string
          logged_at?: string | null
          mood_rating?: number | null
          notes?: string | null
          sleep_hours?: number | null
          stress_level?: number | null
          user_id?: string
        }
        Relationships: []
      }
      xp_logs: {
        Row: {
          amount: number
          created_at: string | null
          description: string | null
          id: string
          source: string
          source_id: string | null
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          description?: string | null
          id?: string
          source: string
          source_id?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          description?: string | null
          id?: string
          source?: string
          source_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "xp_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_courses_with_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_id: number
          course_title: string
          course_description: string | null
          school_name: string
          masterschool: string
          difficulty_level: string | null
          topic: string | null
          duration_hours: number | null
          xp_threshold: number | null
          status: string | null
          created_at: string | null
          chapter_count: number
          total_lessons: number
        }[]
      }
      get_chapters_for_course: {
        Args: { course_id_param: number }
        Returns: {
          course_id: number
          course_title: string
          chapter_id: string
          chapter_title: string
          chapter_order: number
          lesson_count: number
          lesson_titles: string
        }[]
      }
      get_lessons_for_chapter: {
        Args: { chapter_id_param: string }
        Returns: {
          lesson_id: string
          lesson_title: string
          lesson_content: string | null
          attached_to_chapter: string
          chapter_id: string
          course_id: number
          course_title: string
          school_name: string
          masterschool: string
          difficulty_level: string | null
          chapter_title: string
          chapter_order: number
        }[]
      }
      search_courses: {
        Args: { search_term_param: string }
        Returns: {
          course_id: number
          course_title: string
          course_description: string | null
          school_name: string
          masterschool: string
          difficulty_level: string | null
          topic: string | null
          duration_hours: number | null
          xp_threshold: number | null
          chapter_count: number
          total_lessons: number
          relevance_score: number
        }[]
      }
      get_course_progress: {
        Args: { user_id_param: string; course_id_param: number }
        Returns: {
          course_id: number
          course_title: string
          total_chapters: number
          total_lessons: number
          completed_lessons: number
          progress_percentage: number
        }[]
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _user_id: string
          _role: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
      setup_admin_user: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
