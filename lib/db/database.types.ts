export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      conversations: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      draft_versions: {
        Row: {
          author: string
          content: string
          created_at: string
          draft_id: string
          id: string
          prompt_version: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          author: string
          content: string
          created_at?: string
          draft_id: string
          id?: string
          prompt_version?: string | null
          updated_at?: string
          user_id?: string
          version: number
        }
        Update: {
          author?: string
          content?: string
          created_at?: string
          draft_id?: string
          id?: string
          prompt_version?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "draft_versions_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "drafts"
            referencedColumns: ["id"]
          },
        ]
      }
      drafts: {
        Row: {
          conversation_id: string | null
          created_at: string
          current_version_id: string | null
          id: string
          network: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          created_at?: string
          current_version_id?: string | null
          id?: string
          network: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          current_version_id?: string | null
          id?: string
          network?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "drafts_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drafts_current_version_fkey"
            columns: ["current_version_id", "id"]
            isOneToOne: false
            referencedRelation: "draft_versions"
            referencedColumns: ["id", "draft_id"]
          },
        ]
      }
      memories: {
        Row: {
          archived_at: string | null
          content: string
          created_at: string
          id: string
          search: unknown
          source: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          content: string
          created_at?: string
          id?: string
          search?: never
          source?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          archived_at?: string | null
          content?: string
          created_at?: string
          id?: string
          search?: never
          source?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          parts: NonNullable<Json>
          role: string
          token_usage: Json | null
          ui_message_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          parts: NonNullable<Json>
          role: string
          token_usage?: Json | null
          ui_message_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          parts?: NonNullable<Json>
          role?: string
          token_usage?: Json | null
          ui_message_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      post_metrics: {
        Row: {
          captured_at: string
          comments: number | null
          created_at: string
          id: string
          impressions: number | null
          likes: number | null
          scheduled_post_id: string
          shares: number | null
          source: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          comments?: number | null
          created_at?: string
          id?: string
          impressions?: number | null
          likes?: number | null
          scheduled_post_id: string
          shares?: number | null
          source: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          captured_at?: string
          comments?: number | null
          created_at?: string
          id?: string
          impressions?: number | null
          likes?: number | null
          scheduled_post_id?: string
          shares?: number | null
          source?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_metrics_scheduled_post_id_fkey"
            columns: ["scheduled_post_id"]
            isOneToOne: false
            referencedRelation: "scheduled_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          audience: string | null
          created_at: string
          goals: string | null
          id: string
          off_limits_topics: string
          onboarding_status: string
          role: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audience?: string | null
          created_at?: string
          goals?: string | null
          id?: string
          off_limits_topics?: string
          onboarding_status?: string
          role?: string | null
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          audience?: string | null
          created_at?: string
          goals?: string | null
          id?: string
          off_limits_topics?: string
          onboarding_status?: string
          role?: string | null
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      scheduled_posts: {
        Row: {
          approved_at: string
          attempts: number
          claimed_at: string | null
          created_at: string
          draft_id: string
          draft_version_id: string
          error: string | null
          external_post_id: string | null
          external_url: string | null
          id: string
          idempotency_key: string
          network: string
          published_at: string | null
          run_at: string
          social_account_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          draft_id: string
          draft_version_id: string
          error?: string | null
          external_post_id?: string | null
          external_url?: string | null
          id?: string
          idempotency_key?: string
          network: string
          published_at?: string | null
          run_at: string
          social_account_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          approved_at?: string
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          draft_id?: string
          draft_version_id?: string
          error?: string | null
          external_post_id?: string | null
          external_url?: string | null
          id?: string
          idempotency_key?: string
          network?: string
          published_at?: string | null
          run_at?: string
          social_account_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_posts_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_draft_version_id_draft_id_fkey"
            columns: ["draft_version_id", "draft_id"]
            isOneToOne: false
            referencedRelation: "draft_versions"
            referencedColumns: ["id", "draft_id"]
          },
          {
            foreignKeyName: "scheduled_posts_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_account_tokens: {
        Row: {
          access_token_encrypted: string
          created_at: string
          refresh_token_encrypted: string | null
          social_account_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token_encrypted: string
          created_at?: string
          refresh_token_encrypted?: string | null
          social_account_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token_encrypted?: string
          created_at?: string
          refresh_token_encrypted?: string | null
          social_account_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_account_tokens_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: true
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_accounts: {
        Row: {
          created_at: string
          display_name: string
          expires_at: string | null
          external_id: string
          id: string
          network: string
          scopes: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          expires_at?: string | null
          external_id: string
          id?: string
          network: string
          scopes?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          expires_at?: string | null
          external_id?: string
          id?: string
          network?: string
          scopes?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      source_posts: {
        Row: {
          content: string
          created_at: string
          id: string
          metrics: NonNullable<Json>
          network: string
          posted_at: string | null
          search: unknown
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          metrics?: NonNullable<Json>
          network?: string
          posted_at?: string | null
          search?: never
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          metrics?: NonNullable<Json>
          network?: string
          posted_at?: string | null
          search?: never
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      usage_events: {
        Row: {
          cost_usd: number
          created_at: string
          id: string
          input_tokens: number
          kind: string
          model: string
          output_tokens: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cost_usd?: number
          created_at?: string
          id?: string
          input_tokens?: number
          kind: string
          model: string
          output_tokens?: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          cost_usd?: number
          created_at?: string
          id?: string
          input_tokens?: number
          kind?: string
          model?: string
          output_tokens?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weekly_reviews: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          facts: NonNullable<Json>
          id: string
          model: string
          prompt_version: string
          updated_at: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          created_at?: string
          facts: NonNullable<Json>
          id?: string
          model: string
          prompt_version: string
          updated_at?: string
          user_id?: string
          week_start: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          facts?: NonNullable<Json>
          id?: string
          model?: string
          prompt_version?: string
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
      voice_profiles: {
        Row: {
          created_at: string
          do_examples: string[]
          dont_examples: string[]
          id: string
          prompt_version: string
          rules: NonNullable<Json>
          summary: string
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          do_examples?: string[]
          dont_examples?: string[]
          id?: string
          prompt_version: string
          rules?: NonNullable<Json>
          summary?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Update: {
          created_at?: string
          do_examples?: string[]
          dont_examples?: string[]
          id?: string
          prompt_version?: string
          rules?: NonNullable<Json>
          summary?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_due_posts: {
        Args: { p_limit?: number }
        Returns: {
          approved_at: string
          attempts: number
          claimed_at: string | null
          created_at: string
          draft_id: string
          draft_version_id: string
          error: string | null
          external_post_id: string | null
          external_url: string | null
          id: string
          idempotency_key: string
          network: string
          published_at: string | null
          run_at: string
          social_account_id: string | null
          status: string
          updated_at: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "scheduled_posts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      resolve_needs_check: {
        Args: { p_scheduled_post_id: string; p_went_out: boolean }
        Returns: undefined
      }
      save_social_account: {
        Args: {
          p_access_token_encrypted: string
          p_display_name: string
          p_expires_at: string | null
          p_external_id: string
          p_network: string
          p_refresh_token_encrypted: string | null
          p_scopes: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
