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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_emails: {
        Row: {
          email: string
        }
        ComputedFields: never
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          link: string | null
          metadata: NonNullable<Json>
          read_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          kind: string
          link?: string | null
          metadata?: NonNullable<Json>
          read_at?: string | null
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          link?: string | null
          metadata?: NonNullable<Json>
          read_at?: string | null
          title?: string
        }
        Relationships: []
      }
      application_updates: {
        Row: {
          application_id: string
          created_at: string
          created_by: string | null
          email_sent: boolean
          id: string
          message: string
          status: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          created_at?: string
          created_by?: string | null
          email_sent?: boolean
          id?: string
          message?: string
          status: string
        }
        Update: {
          application_id?: string
          created_at?: string
          created_by?: string | null
          email_sent?: boolean
          id?: string
          message?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_updates_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "job_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string
          id: string
          published: boolean
          published_at: string | null
          slug: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          published?: boolean
          published_at?: string | null
          slug: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          published?: boolean
          published_at?: string | null
          slug?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      builder_page_revisions: {
        Row: {
          blocks: NonNullable<Json>
          created_at: string
          id: string
          page_id: string
          settings: NonNullable<Json>
          title: string
        }
        ComputedFields: never
        Insert: {
          blocks?: NonNullable<Json>
          created_at?: string
          id?: string
          page_id: string
          settings?: NonNullable<Json>
          title: string
        }
        Update: {
          blocks?: NonNullable<Json>
          created_at?: string
          id?: string
          page_id?: string
          settings?: NonNullable<Json>
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "builder_page_revisions_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "builder_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      builder_pages: {
        Row: {
          blocks: NonNullable<Json>
          created_at: string
          id: string
          published: boolean
          settings: NonNullable<Json>
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocks?: NonNullable<Json>
          created_at?: string
          id?: string
          published?: boolean
          settings?: NonNullable<Json>
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          blocks?: NonNullable<Json>
          created_at?: string
          id?: string
          published?: boolean
          settings?: NonNullable<Json>
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      careers: {
        Row: {
          created_at: string
          description: string
          id: string
          location: string
          published: boolean
          requirements: string[]
          responsibilities: string[]
          slug: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          location?: string
          published?: boolean
          requirements?: string[]
          responsibilities?: string[]
          slug: string
          title: string
          type?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          location?: string
          published?: boolean
          requirements?: string[]
          responsibilities?: string[]
          slug?: string
          title?: string
          type?: string
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string
          page: string | null
          status: string
          visitor_email: string
          visitor_name: string
          visitor_phone: string
          visitor_token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string
          page?: string | null
          status?: string
          visitor_email: string
          visitor_name: string
          visitor_phone: string
          visitor_token?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string
          page?: string | null
          status?: string
          visitor_email?: string
          visitor_name?: string
          visitor_phone?: string
          visitor_token?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender: string
        }
        ComputedFields: never
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_content_events: {
        Row: {
          action: string
          collection: string | null
          created_at: string
          event_id: string
          record_id: string | null
          result: NonNullable<Json>
          status: number
        }
        ComputedFields: never
        Insert: {
          action: string
          collection?: string | null
          created_at?: string
          event_id: string
          record_id?: string | null
          result?: NonNullable<Json>
          status?: number
        }
        Update: {
          action?: string
          collection?: string | null
          created_at?: string
          event_id?: string
          record_id?: string | null
          result?: NonNullable<Json>
          status?: number
        }
        Relationships: []
      }
      email_delivery_logs: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          provider_id: string | null
          recipient: string
          status: string
          subject: string
          template: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          provider_id?: string | null
          recipient: string
          status: string
          subject: string
          template: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          provider_id?: string | null
          recipient?: string
          status?: string
          subject?: string
          template?: string
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          question: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          question: string
        }
        Update: {
          answer?: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          question?: string
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          address: string
          admin_notes: string
          career_id: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          interview_at: string | null
          interview_location: string | null
          interview_message: string | null
          last_name: string
          phone: string
          portfolio_url: string | null
          position: string
          resume_name: string
          resume_path: string
          resume_size: number
          resume_type: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          admin_notes?: string
          career_id?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          interview_at?: string | null
          interview_location?: string | null
          interview_message?: string | null
          last_name: string
          phone: string
          portfolio_url?: string | null
          position: string
          resume_name: string
          resume_path: string
          resume_size: number
          resume_type: string
          status?: string
          updated_at?: string
        }
        Update: {
          address?: string
          admin_notes?: string
          career_id?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          interview_at?: string | null
          interview_location?: string | null
          interview_message?: string | null
          last_name?: string
          phone?: string
          portfolio_url?: string | null
          position?: string
          resume_name?: string
          resume_path?: string
          resume_size?: number
          resume_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_career_id_fkey"
            columns: ["career_id"]
            isOneToOne: false
            referencedRelation: "careers"
            referencedColumns: ["id"]
          },
        ]
      }
      password_reset_codes: {
        Row: {
          attempts: number
          code_hash: string
          consumed_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          user_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      portfolio_projects: {
        Row: {
          category: string
          challenge: string
          client: string | null
          created_at: string
          duration: string | null
          features: string[]
          gallery: string[]
          id: string
          image_url: string | null
          industry: string | null
          live_url: string | null
          overview: string
          published: boolean
          results: string
          slug: string
          solution: string
          summary: string
          technologies: string[]
          title: string
          year: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          challenge?: string
          client?: string | null
          created_at?: string
          duration?: string | null
          features?: string[]
          gallery?: string[]
          id?: string
          image_url?: string | null
          industry?: string | null
          live_url?: string | null
          overview?: string
          published?: boolean
          results?: string
          slug: string
          solution?: string
          summary?: string
          technologies?: string[]
          title: string
          year?: string | null
        }
        Update: {
          category?: string
          challenge?: string
          client?: string | null
          created_at?: string
          duration?: string | null
          features?: string[]
          gallery?: string[]
          id?: string
          image_url?: string | null
          industry?: string | null
          live_url?: string | null
          overview?: string
          published?: boolean
          results?: string
          slug?: string
          solution?: string
          summary?: string
          technologies?: string[]
          title?: string
          year?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          buy_url: string | null
          category: string
          created_at: string
          demo_url: string | null
          description: string
          features: string[]
          id: string
          image_url: string | null
          name: string
          price: number | null
          published: boolean
          sale_price: number | null
          slug: string
          tagline: string
        }
        ComputedFields: never
        Insert: {
          buy_url?: string | null
          category?: string
          created_at?: string
          demo_url?: string | null
          description?: string
          features?: string[]
          id?: string
          image_url?: string | null
          name: string
          price?: number | null
          published?: boolean
          sale_price?: number | null
          slug: string
          tagline?: string
        }
        Update: {
          buy_url?: string | null
          category?: string
          created_at?: string
          demo_url?: string | null
          description?: string
          features?: string[]
          id?: string
          image_url?: string | null
          name?: string
          price?: number | null
          published?: boolean
          sale_price?: number | null
          slug?: string
          tagline?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          enabled: boolean
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          enabled?: boolean
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      website_submissions: {
        Row: {
          company: string | null
          created_at: string
          delivered_to_crm: boolean
          email: string | null
          id: string
          kind: string
          message: string | null
          name: string | null
          page: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          delivered_to_crm?: boolean
          email?: string | null
          id?: string
          kind: string
          message?: string | null
          name?: string | null
          page?: string | null
          phone?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          delivered_to_crm?: boolean
          email?: string | null
          id?: string
          kind?: string
          message?: string | null
          name?: string | null
          page?: string | null
          phone?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "client"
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
    Enums: {
      app_role: ["admin", "client"],
    },
  },
} as const
