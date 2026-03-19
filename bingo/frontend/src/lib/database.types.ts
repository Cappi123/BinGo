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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      bingo_cards: {
        Row: {
          created_at: string
          deleted_at: string | null
          end_date: string | null
          grid_size: number
          id: string
          is_active: boolean
          start_date: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          end_date?: string | null
          grid_size: number
          id?: string
          is_active?: boolean
          start_date: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          end_date?: string | null
          grid_size?: number
          id?: string
          is_active?: boolean
          start_date?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      bingo_event_logs: {
        Row: {
          card_id: string | null
          event_type: string
          id: string
          new_value: Json
          old_value: Json
          square_id: string | null
          timestamp: string
          user_id: string | null
        }
        Insert: {
          card_id?: string | null
          event_type: string
          id?: string
          new_value: Json
          old_value: Json
          square_id?: string | null
          timestamp?: string
          user_id?: string | null
        }
        Update: {
          card_id?: string | null
          event_type?: string
          id?: string
          new_value?: Json
          old_value?: Json
          square_id?: string | null
          timestamp?: string
          user_id?: string | null
        }
        Relationships: []
      }
      bingo_squares: {
        Row: {
          card_id: string
          category: string
          column: number
          created_at: string
          deleted_at: string | null
          description: string
          id: string
          is_active: boolean
          is_free_space: boolean
          row: number
          subcategory: string | null
          target: number | null
          updated_at: string
        }
        Insert: {
          card_id: string
          category: string
          column: number
          created_at?: string
          deleted_at?: string | null
          description: string
          id?: string
          is_active?: boolean
          is_free_space: boolean
          row: number
          subcategory?: string | null
          target?: number | null
          updated_at?: string
        }
        Update: {
          card_id?: string
          category?: string
          column?: number
          created_at?: string
          deleted_at?: string | null
          description?: string
          id?: string
          is_active?: boolean
          is_free_space?: boolean
          row?: number
          subcategory?: string | null
          target?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bingo_squares_card_id_61cf9a27_fk_bingo_cards_id"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "bingo_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      bins_bin: {
        Row: {
          address_block_house_number: string
          address_building_name: string
          address_postal_code: string
          address_street_name: string
          bin_type: string
          brand: string
          collection_method: string
          created_at: string
          deleted_at: string | null
          description: string
          fmel_upd_d: string
          hyperlink: string
          id: string
          inc_crc: string
          is_active: boolean
          land_x_address_point: number | null
          land_y_address_point: number | null
          latitude: number | null
          location: unknown
          longitude: number | null
          name: string
          updated_at: string
        }
        Insert: {
          address_block_house_number: string
          address_building_name: string
          address_postal_code: string
          address_street_name: string
          bin_type: string
          brand: string
          collection_method: string
          created_at: string
          deleted_at?: string | null
          description: string
          fmel_upd_d: string
          hyperlink: string
          id: string
          inc_crc: string
          is_active: boolean
          land_x_address_point?: number | null
          land_y_address_point?: number | null
          latitude?: number | null
          location: unknown
          longitude?: number | null
          name: string
          updated_at: string
        }
        Update: {
          address_block_house_number?: string
          address_building_name?: string
          address_postal_code?: string
          address_street_name?: string
          bin_type?: string
          brand?: string
          collection_method?: string
          created_at?: string
          deleted_at?: string | null
          description?: string
          fmel_upd_d?: string
          hyperlink?: string
          id?: string
          inc_crc?: string
          is_active?: boolean
          land_x_address_point?: number | null
          land_y_address_point?: number | null
          latitude?: number | null
          location?: unknown
          longitude?: number | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      bins_binwastetype: {
        Row: {
          bin_id: string
          id: number
          waste_type_id: number
        }
        Insert: {
          bin_id: string
          id?: number
          waste_type_id: number
        }
        Update: {
          bin_id?: string
          id?: number
          waste_type_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "bins_binwastetype_bin_id_5265841e_fk_bins_bin_id"
            columns: ["bin_id"]
            isOneToOne: false
            referencedRelation: "bins_bin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bins_binwastetype_waste_type_id_ccc0139c_fk_bins_wastetype_id"
            columns: ["waste_type_id"]
            isOneToOne: false
            referencedRelation: "bins_wastetype"
            referencedColumns: ["id"]
          },
        ]
      }
      bins_wastetype: {
        Row: {
          id: number
          name: string
        }
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      dusers: {
        Row: {
          avatar_url: string | null
          email: string | null
          is_active: boolean | null
          is_staff: boolean | null
          is_superuser: boolean | null
          last_login: string | null
          password: string | null
          user_id: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          email?: string | null
          is_active?: boolean | null
          is_staff?: boolean | null
          is_superuser?: boolean | null
          last_login?: string | null
          password?: string | null
          user_id: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          email?: string | null
          is_active?: boolean | null
          is_staff?: boolean | null
          is_superuser?: boolean | null
          last_login?: string | null
          password?: string | null
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      events_event: {
        Row: {
          created_at: string
          deleted_at: string | null
          description: string
          end_date: string | null
          event_type: string
          id: string
          is_active: boolean
          location: string
          location_url: string
          max_participants: number | null
          name: string
          organizer: string
          points_awarded: number
          registration_deadline: string | null
          start_date: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          description: string
          end_date?: string | null
          event_type: string
          id?: string
          is_active?: boolean
          location: string
          location_url: string
          max_participants?: number | null
          name: string
          organizer: string
          points_awarded: number
          registration_deadline?: string | null
          start_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          description?: string
          end_date?: string | null
          event_type?: string
          id?: string
          is_active?: boolean
          location?: string
          location_url?: string
          max_participants?: number | null
          name?: string
          organizer?: string
          points_awarded?: number
          registration_deadline?: string | null
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      events_eventregistration: {
        Row: {
          attendance: boolean
          created_at: string
          deleted_at: string | null
          event_id: string
          id: string
          is_active: boolean
          notes: string
          registration_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          attendance: boolean
          created_at?: string
          deleted_at?: string | null
          event_id: string
          id?: string
          is_active?: boolean
          notes: string
          registration_date: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          attendance?: boolean
          created_at?: string
          deleted_at?: string | null
          event_id?: string
          id?: string
          is_active?: boolean
          notes?: string
          registration_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_eventregistration_event_id_9b88b424_fk_events_event_id"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events_event"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_eventregistration_user_id_d0835e90_fk_dusers_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "dusers"
            referencedColumns: ["user_id"]
          },
        ]
      }
      minigame_sessions: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          is_active: boolean
          minigame_id: string
          points_awarded: number
          score: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          minigame_id: string
          points_awarded: number
          score: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          minigame_id?: string
          points_awarded?: number
          score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "minigame_sessions_minigame_id_89b020e4_fk_minigames_id"
            columns: ["minigame_id"]
            isOneToOne: false
            referencedRelation: "minigames"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "minigame_sessions_user_id_a576b6c9_fk_dusers_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "dusers"
            referencedColumns: ["user_id"]
          },
        ]
      }
      minigames: {
        Row: {
          created_at: string
          default_points_reward: number
          deleted_at: string | null
          description: string
          id: string
          is_active: boolean
          level: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          default_points_reward: number
          deleted_at?: string | null
          description: string
          id?: string
          is_active?: boolean
          level: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          default_points_reward?: number
          deleted_at?: string | null
          description?: string
          id?: string
          is_active?: boolean
          level?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      points_history: {
        Row: {
          action: string
          created_at: string
          deleted_at: string | null
          description: string | null
          id: string
          is_active: boolean
          points: number
          related_object_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          points: number
          related_object_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          action?: string
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          points?: number
          related_object_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "points_history_user_id_100f1913_fk_dusers_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "dusers"
            referencedColumns: ["user_id"]
          },
        ]
      }
      recycling_entries: {
        Row: {
          created_at: string
          deleted_at: string | null
          id: string
          is_active: boolean
          points: number
          quantity: number
          recycling_log_id: string
          updated_at: string
          waste_type_id: number
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          points: number
          quantity: number
          recycling_log_id: string
          updated_at?: string
          waste_type_id: number
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          points?: number
          quantity?: number
          recycling_log_id?: string
          updated_at?: string
          waste_type_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "entries_recycling_log_id_019297f7_fk_recycling_logs_id"
            columns: ["recycling_log_id"]
            isOneToOne: false
            referencedRelation: "recycling_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entries_waste_type_id_c4237133_fk_bins_wastetype_id"
            columns: ["waste_type_id"]
            isOneToOne: false
            referencedRelation: "bins_wastetype"
            referencedColumns: ["id"]
          },
        ]
      }
      recycling_logs: {
        Row: {
          bin_id: string
          created_at: string
          deleted_at: string | null
          id: string
          is_active: boolean
          total_points: number
          updated_at: string
          user_id: string
        }
        Insert: {
          bin_id: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          total_points: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          bin_id?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          total_points?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recycling_logs_bin_id_a02c04dd_fk_bins_bin_id"
            columns: ["bin_id"]
            isOneToOne: false
            referencedRelation: "bins_bin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recycling_logs_user_id_99b8615a_fk_dusers_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "dusers"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_bingo_cards: {
        Row: {
          card_id: string
          completed_at: string | null
          created_at: string
          deleted_at: string | null
          enrolled_at: string
          id: string
          is_active: boolean
          is_winner: boolean
          points_awarded: number
          total_progress: number
          updated_at: string
          user_id: string
        }
        Insert: {
          card_id: string
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          enrolled_at: string
          id?: string
          is_active?: boolean
          is_winner: boolean
          points_awarded: number
          total_progress: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          card_id?: string
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          enrolled_at?: string
          id?: string
          is_active?: boolean
          is_winner?: boolean
          points_awarded?: number
          total_progress?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_bingo_cards_card_id_d779cea1_fk_bingo_cards_id"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "bingo_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bingo_cards_user_id_7ad326ae_fk_dusers_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "dusers"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_bingo_square: {
        Row: {
          column: number
          completed_at: string | null
          created_at: string
          deleted_at: string | null
          id: string
          is_active: boolean
          is_completed: boolean
          progress: number
          row: number
          square_id: string
          target: number | null
          updated_at: string
          user_card_id: string
        }
        Insert: {
          column: number
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          is_completed: boolean
          progress: number
          row: number
          square_id: string
          target?: number | null
          updated_at?: string
          user_card_id: string
        }
        Update: {
          column?: number
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          is_completed?: boolean
          progress?: number
          row?: number
          square_id?: string
          target?: number | null
          updated_at?: string
          user_card_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_bingo_square_square_id_d8d7d569_fk_bingo_squares_id"
            columns: ["square_id"]
            isOneToOne: false
            referencedRelation: "bingo_squares"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_bingo_square_user_card_id_bfc9fb46_fk_user_bingo_cards_id"
            columns: ["user_card_id"]
            isOneToOne: false
            referencedRelation: "user_bingo_cards"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      leaderboard_all_time: {
        Row: {
          rank: number | null
          total_points: number | null
          user_id: string | null
          username: string | null
        }
        Relationships: [
          {
            foreignKeyName: "points_history_user_id_100f1913_fk_dusers_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "dusers"
            referencedColumns: ["user_id"]
          },
        ]
      }
      leaderboard_annual: {
        Row: {
          rank: number | null
          total_points: number | null
          user_id: string | null
          username: string | null
          year: string | null
        }
        Relationships: [
          {
            foreignKeyName: "points_history_user_id_100f1913_fk_dusers_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "dusers"
            referencedColumns: ["user_id"]
          },
        ]
      }
      leaderboard_monthly: {
        Row: {
          month: string | null
          rank: number | null
          total_points: number | null
          user_id: string | null
          username: string | null
        }
        Relationships: [
          {
            foreignKeyName: "points_history_user_id_100f1913_fk_dusers_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "dusers"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Functions: {
      bins_in_bbox: {
        Args: {
          max_lat: number
          max_long: number
          min_lat: number
          min_long: number
        }
        Returns: {
          dist_meters: number
          id: string
          lat: number
          long: number
          name: string
          waste_type_ids: number[]
          waste_types: string[]
        }[]
      }
      ensure_user_bingo_card: { Args: { in_user_id: string }; Returns: string }
      fetch_events_range:
        | {
            Args: {
              p_days_future?: number
              p_days_past?: number
              p_limit?: number
              p_now?: string
              p_offset?: number
            }
            Returns: {
              end_date: string
              has_more: boolean
              id: string
              start_date: string
              title: string
            }[]
          }
        | {
            Args: {
              p_days_future?: number
              p_days_past?: number
              p_limit?: number
              p_offset?: number
            }
            Returns: Json
          }
        | {
            Args: {
              p_days_before_now?: number
              p_months_after_now?: number
              p_tz?: string
            }
            Returns: {
              created_at: string
              deleted_at: string | null
              description: string
              end_date: string | null
              event_type: string
              id: string
              is_active: boolean
              location: string
              location_url: string
              max_participants: number | null
              name: string
              organizer: string
              points_awarded: number
              registration_deadline: string | null
              start_date: string
              updated_at: string
            }[]
            SetofOptions: {
              from: "*"
              to: "events_event"
              isOneToOne: false
              isSetofReturn: true
            }
          }
        | {
            Args: {
              p_days_future?: number
              p_days_past?: number
              p_now?: string
            }
            Returns: {
              created_at: string
              deleted_at: string | null
              description: string
              end_date: string | null
              event_type: string
              id: string
              is_active: boolean
              location: string
              location_url: string
              max_participants: number | null
              name: string
              organizer: string
              points_awarded: number
              registration_deadline: string | null
              start_date: string
              updated_at: string
            }[]
            SetofOptions: {
              from: "*"
              to: "events_event"
              isOneToOne: false
              isSetofReturn: true
            }
          }
      fetch_events_range_days_paginated: {
        Args: {
          p_days_future?: number
          p_days_past?: number
          p_limit?: number
          p_offset?: number
        }
        Returns: Json
      }
      fetch_events_range_days_paginated_test: {
        Args: {
          p_days_future?: number
          p_days_past?: number
          p_limit?: number
          p_offset?: number
          p_user_id: string
        }
        Returns: Json
      }
      fetch_events_range_paged: {
        Args: {
          p_days_future?: number
          p_days_past?: number
          p_limit?: number
          p_offset?: number
        }
        Returns: Json
      }
      get_active_bingo_card: { Args: never; Returns: Json }
      monthly_recycle_day_counts: {
        Args: { p_month: number; p_tz?: string; p_year: number }
        Returns: {
          day_local: string
          total_items: number
        }[]
      }
      nearby_bins_paged: {
        Args: {
          in_lat: number
          in_long: number
          max_distance_m?: number
          page_number?: number
          page_size?: number
        }
        Returns: {
          dist_meters: number
          id: string
          lat: number
          long: number
          name: string
          waste_type_ids: number[]
          waste_types: string[]
        }[]
      }
      user_recycle_log_cards: {
        Args: { p_limit?: number; p_offset?: number; p_tz?: string }
        Returns: Json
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
