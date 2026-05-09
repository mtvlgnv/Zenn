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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      course_announcements: {
        Row: {
          author_id: string | null
          author_name: string
          body: string
          course_code: string
          created_at: string
          id: string
          pinned: boolean
          title: string
        }
        Insert: {
          author_id?: string | null
          author_name?: string
          body: string
          course_code: string
          created_at?: string
          id?: string
          pinned?: boolean
          title: string
        }
        Update: {
          author_id?: string | null
          author_name?: string
          body?: string
          course_code?: string
          created_at?: string
          id?: string
          pinned?: boolean
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_announcements_course_code_fkey"
            columns: ["course_code"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["code"]
          },
        ]
      }
      course_grades: {
        Row: {
          breakdown: Json
          course_code: string
          current_grade: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          breakdown?: Json
          course_code: string
          current_grade?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          breakdown?: Json
          course_code?: string
          current_grade?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_grades_course_code_fkey"
            columns: ["course_code"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["code"]
          },
        ]
      }
      course_materials: {
        Row: {
          course_code: string
          created_at: string
          duration_minutes: number | null
          id: string
          pages: number | null
          title: string
          type: string
          uploaded_by: string | null
          url: string | null
          week: number
        }
        Insert: {
          course_code: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          pages?: number | null
          title: string
          type: string
          uploaded_by?: string | null
          url?: string | null
          week: number
        }
        Update: {
          course_code?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          pages?: number | null
          title?: string
          type?: string
          uploaded_by?: string | null
          url?: string | null
          week?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_materials_course_code_fkey"
            columns: ["course_code"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["code"]
          },
        ]
      }
      course_schedule: {
        Row: {
          building_id: string | null
          course_code: string
          course_color: string
          course_name: string
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          notes: string | null
          room: string
          start_time: string
          teacher_id: string | null
          teacher_name: string | null
          type: string
          updated_at: string
        }
        Insert: {
          building_id?: string | null
          course_code: string
          course_color?: string
          course_name: string
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          notes?: string | null
          room: string
          start_time: string
          teacher_id?: string | null
          teacher_name?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          building_id?: string | null
          course_code?: string
          course_color?: string
          course_name?: string
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          notes?: string | null
          room?: string
          start_time?: string
          teacher_id?: string | null
          teacher_name?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      courses: {
        Row: {
          canvas_url: string | null
          code: string
          created_at: string
          current_week: number | null
          description: string | null
          ects: number
          instructor: string
          instructor_role: string | null
          learning_objectives: string[] | null
          office_hours: string | null
          semester: string | null
          slack_url: string | null
          syllabus_url: string | null
          title: string
          weeks: number | null
        }
        Insert: {
          canvas_url?: string | null
          code: string
          created_at?: string
          current_week?: number | null
          description?: string | null
          ects?: number
          instructor: string
          instructor_role?: string | null
          learning_objectives?: string[] | null
          office_hours?: string | null
          semester?: string | null
          slack_url?: string | null
          syllabus_url?: string | null
          title: string
          weeks?: number | null
        }
        Update: {
          canvas_url?: string | null
          code?: string
          created_at?: string
          current_week?: number | null
          description?: string | null
          ects?: number
          instructor?: string
          instructor_role?: string | null
          learning_objectives?: string[] | null
          office_hours?: string | null
          semester?: string | null
          slack_url?: string | null
          syllabus_url?: string | null
          title?: string
          weeks?: number | null
        }
        Relationships: []
      }
      event_attendees: {
        Row: {
          created_at: string
          event_id: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          event_id: string
          status: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "leisure_events"
            referencedColumns: ["id"]
          },
        ]
      }
      leisure_events: {
        Row: {
          building_id: string | null
          capacity: number | null
          category: string
          cover_image_url: string | null
          created_at: string
          description: string | null
          ends_at: string | null
          id: string
          location: string
          price_cents: number
          publisher_id: string
          starts_at: string
          ticket_url: string | null
          title: string
        }
        Insert: {
          building_id?: string | null
          capacity?: number | null
          category: string
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          location: string
          price_cents?: number
          publisher_id: string
          starts_at: string
          ticket_url?: string | null
          title: string
        }
        Update: {
          building_id?: string | null
          capacity?: number | null
          category?: string
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          location?: string
          price_cents?: number
          publisher_id?: string
          starts_at?: string
          ticket_url?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "leisure_events_publisher_id_fkey"
            columns: ["publisher_id"]
            isOneToOne: false
            referencedRelation: "publishers"
            referencedColumns: ["id"]
          },
        ]
      }
      market_listing_images: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          position: number
          url: string
        }
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          position?: number
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          position?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_listing_images_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "market_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      market_listings: {
        Row: {
          building_id: string | null
          category: string
          condition: string
          course_code: string | null
          created_at: string
          currency: string
          description: string | null
          id: string
          is_negotiable: boolean
          location: string | null
          price_cents: number
          seller_id: string
          sold_at: string | null
          status: string
          title: string
          updated_at: string
          views: number
        }
        Insert: {
          building_id?: string | null
          category: string
          condition: string
          course_code?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          is_negotiable?: boolean
          location?: string | null
          price_cents?: number
          seller_id: string
          sold_at?: string | null
          status?: string
          title: string
          updated_at?: string
          views?: number
        }
        Update: {
          building_id?: string | null
          category?: string
          condition?: string
          course_code?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          is_negotiable?: boolean
          location?: string | null
          price_cents?: number
          seller_id?: string
          sold_at?: string | null
          status?: string
          title?: string
          updated_at?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "market_listings_course_code_fkey"
            columns: ["course_code"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["code"]
          },
        ]
      }
      market_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          listing_id: string
          read_at: string | null
          recipient_id: string
          sender_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          listing_id: string
          read_at?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          listing_id?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_messages_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "market_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      market_saved: {
        Row: {
          created_at: string
          listing_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_saved_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "market_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      news_articles: {
        Row: {
          body: string
          category: string
          dek: string | null
          hero_image_url: string | null
          id: string
          published_at: string
          publisher_id: string
          reading_minutes: number | null
          title: string
          views: number
        }
        Insert: {
          body: string
          category?: string
          dek?: string | null
          hero_image_url?: string | null
          id?: string
          published_at?: string
          publisher_id: string
          reading_minutes?: number | null
          title: string
          views?: number
        }
        Update: {
          body?: string
          category?: string
          dek?: string | null
          hero_image_url?: string | null
          id?: string
          published_at?: string
          publisher_id?: string
          reading_minutes?: number | null
          title?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "news_articles_publisher_id_fkey"
            columns: ["publisher_id"]
            isOneToOne: false
            referencedRelation: "publishers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          auto_translate: boolean | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          date_format: string | null
          department: string | null
          full_name: string | null
          id: string
          locale: string | null
          office_hours: string | null
          programme: string | null
          role: string
          skills: string[]
          student_id: string | null
          time_format: string | null
          timezone: string | null
          title: string | null
          university: string | null
          week_start: string | null
          year_of_study: string | null
        }
        Insert: {
          auto_translate?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          date_format?: string | null
          department?: string | null
          full_name?: string | null
          id: string
          locale?: string | null
          office_hours?: string | null
          programme?: string | null
          role: string
          skills?: string[]
          student_id?: string | null
          time_format?: string | null
          timezone?: string | null
          title?: string | null
          university?: string | null
          week_start?: string | null
          year_of_study?: string | null
        }
        Update: {
          auto_translate?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          date_format?: string | null
          department?: string | null
          full_name?: string | null
          id?: string
          locale?: string | null
          office_hours?: string | null
          programme?: string | null
          role?: string
          skills?: string[]
          student_id?: string | null
          time_format?: string | null
          timezone?: string | null
          title?: string | null
          university?: string | null
          week_start?: string | null
          year_of_study?: string | null
        }
        Relationships: []
      }
      publishers: {
        Row: {
          bio: string | null
          created_at: string
          handle: string
          id: string
          logo_url: string | null
          name: string
          owner_id: string
          type: string
          verified: boolean
        }
        Insert: {
          bio?: string | null
          created_at?: string
          handle: string
          id?: string
          logo_url?: string | null
          name: string
          owner_id: string
          type: string
          verified?: boolean
        }
        Update: {
          bio?: string | null
          created_at?: string
          handle?: string
          id?: string
          logo_url?: string | null
          name?: string
          owner_id?: string
          type?: string
          verified?: boolean
        }
        Relationships: []
      }
      user_notification_prefs: {
        Row: {
          prefs: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          prefs?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          prefs?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_privacy_prefs: {
        Row: {
          prefs: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          prefs?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          prefs?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
