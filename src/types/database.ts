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
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          changed_at: string
          id: number
          record_id: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changed_at?: string
          id?: never
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changed_at?: string
          id?: never
          record_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          id: string
          is_demo: boolean
          is_youth: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_demo?: boolean
          is_youth?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_demo?: boolean
          is_youth?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      competitions: {
        Row: {
          created_at: string
          id: string
          is_demo: boolean
          kind: Database["public"]["Enums"]["competition_kind"]
          name: string
          season_id: string
          short_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_demo?: boolean
          kind?: Database["public"]["Enums"]["competition_kind"]
          name: string
          season_id: string
          short_name?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_demo?: boolean
          kind?: Database["public"]["Enums"]["competition_kind"]
          name?: string
          season_id?: string
          short_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitions_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          age_group: string | null
          created_at: string
          email: string
          handled: boolean
          id: string
          kind: string
          message: string
          name: string
          phone: string | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          age_group?: string | null
          created_at?: string
          email: string
          handled?: boolean
          id?: string
          kind?: string
          message: string
          name: string
          phone?: string | null
          subject?: string | null
        }
        Update: {
          age_group?: string | null
          created_at?: string
          email?: string
          handled?: boolean
          id?: string
          kind?: string
          message?: string
          name?: string
          phone?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      galleries: {
        Row: {
          cover_photo_id: string | null
          created_at: string
          description: string | null
          event_date: string | null
          id: string
          is_demo: boolean
          slug: string
          status: Database["public"]["Enums"]["publish_status"]
          team_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cover_photo_id?: string | null
          created_at?: string
          description?: string | null
          event_date?: string | null
          id?: string
          is_demo?: boolean
          slug: string
          status?: Database["public"]["Enums"]["publish_status"]
          team_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cover_photo_id?: string | null
          created_at?: string
          description?: string | null
          event_date?: string | null
          id?: string
          is_demo?: boolean
          slug?: string
          status?: Database["public"]["Enums"]["publish_status"]
          team_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "galleries_cover_photo_id_fkey"
            columns: ["cover_photo_id"]
            isOneToOne: false
            referencedRelation: "photos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "galleries_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_records"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "galleries_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      history_entries: {
        Row: {
          body: string | null
          created_at: string
          id: string
          image_path: string | null
          is_demo: boolean
          sort_order: number
          status: Database["public"]["Enums"]["publish_status"]
          title: string
          updated_at: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          image_path?: string | null
          is_demo?: boolean
          sort_order?: number
          status?: Database["public"]["Enums"]["publish_status"]
          title: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          image_path?: string | null
          is_demo?: boolean
          sort_order?: number
          status?: Database["public"]["Enums"]["publish_status"]
          title?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      matches: {
        Row: {
          competition_id: string | null
          created_at: string
          id: string
          is_demo: boolean
          is_home: boolean
          notes: string | null
          opponent_id: string
          opponent_score: number | null
          our_score: number | null
          quarter_scores: Json | null
          round: string | null
          starts_at: string
          status: Database["public"]["Enums"]["match_status"]
          team_id: string
          ticket_url: string | null
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          competition_id?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          is_home?: boolean
          notes?: string | null
          opponent_id: string
          opponent_score?: number | null
          our_score?: number | null
          quarter_scores?: Json | null
          round?: string | null
          starts_at: string
          status?: Database["public"]["Enums"]["match_status"]
          team_id: string
          ticket_url?: string | null
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          competition_id?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          is_home?: boolean
          notes?: string | null
          opponent_id?: string
          opponent_score?: number | null
          our_score?: number | null
          quarter_scores?: Json | null
          round?: string | null
          starts_at?: string
          status?: Database["public"]["Enums"]["match_status"]
          team_id?: string
          ticket_url?: string | null
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "opponents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_records"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "matches_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      news_articles: {
        Row: {
          author_id: string | null
          contains_minors: boolean
          content: Json | null
          cover_alt: string | null
          cover_image_path: string | null
          created_at: string
          excerpt: string | null
          id: string
          is_demo: boolean
          match_id: string | null
          published_at: string | null
          slug: string
          status: Database["public"]["Enums"]["publish_status"]
          team_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          contains_minors?: boolean
          content?: Json | null
          cover_alt?: string | null
          cover_image_path?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_demo?: boolean
          match_id?: string | null
          published_at?: string | null
          slug: string
          status?: Database["public"]["Enums"]["publish_status"]
          team_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          contains_minors?: boolean
          content?: Json | null
          cover_alt?: string | null
          cover_image_path?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_demo?: boolean
          match_id?: string | null
          published_at?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["publish_status"]
          team_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_articles_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_articles_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_articles_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "next_primary_match"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_articles_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_records"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "news_articles_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          confirm_token: string
          confirmed_at: string | null
          consent_at: string
          created_at: string
          email: string
          id: string
          status: Database["public"]["Enums"]["subscriber_status"]
          unsubscribe_token: string
          unsubscribed_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confirm_token?: string
          confirmed_at?: string | null
          consent_at?: string
          created_at?: string
          email: string
          id?: string
          status?: Database["public"]["Enums"]["subscriber_status"]
          unsubscribe_token?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Update: {
          confirm_token?: string
          confirmed_at?: string | null
          consent_at?: string
          created_at?: string
          email?: string
          id?: string
          status?: Database["public"]["Enums"]["subscriber_status"]
          unsubscribe_token?: string
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      opponents: {
        Row: {
          city: string | null
          created_at: string
          id: string
          is_demo: boolean
          logo_path: string | null
          name: string
          short_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          logo_path?: string | null
          name: string
          short_name?: string | null
          updated_at?: string
        }
        Update: {
          city?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          logo_path?: string | null
          name?: string
          short_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      photos: {
        Row: {
          alt: string | null
          caption: string | null
          consent_confirmed: boolean
          consent_confirmed_at: string | null
          consent_confirmed_by: string | null
          contains_minors: boolean
          created_at: string
          gallery_id: string
          height: number | null
          id: string
          is_demo: boolean
          sort_order: number
          storage_path: string
          updated_at: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          caption?: string | null
          consent_confirmed?: boolean
          consent_confirmed_at?: string | null
          consent_confirmed_by?: string | null
          contains_minors?: boolean
          created_at?: string
          gallery_id: string
          height?: number | null
          id?: string
          is_demo?: boolean
          sort_order?: number
          storage_path: string
          updated_at?: string
          width?: number | null
        }
        Update: {
          alt?: string | null
          caption?: string | null
          consent_confirmed?: boolean
          consent_confirmed_at?: string | null
          consent_confirmed_by?: string | null
          contains_minors?: boolean
          created_at?: string
          gallery_id?: string
          height?: number | null
          id?: string
          is_demo?: boolean
          sort_order?: number
          storage_path?: string
          updated_at?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "photos_consent_confirmed_by_fkey"
            columns: ["consent_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photos_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "galleries"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          bio: string | null
          birth_date: string | null
          consent_date: string | null
          consent_document_path: string | null
          consent_given_by: string | null
          consent_scope: string | null
          created_at: string
          first_name: string
          height_cm: number | null
          id: string
          is_demo: boolean
          is_minor: boolean
          last_name: string
          photo_consent: Database["public"]["Enums"]["consent_status"]
          photo_path: string | null
          position: string | null
          public_profile: boolean
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          birth_date?: string | null
          consent_date?: string | null
          consent_document_path?: string | null
          consent_given_by?: string | null
          consent_scope?: string | null
          created_at?: string
          first_name: string
          height_cm?: number | null
          id?: string
          is_demo?: boolean
          is_minor?: boolean
          last_name: string
          photo_consent?: Database["public"]["Enums"]["consent_status"]
          photo_path?: string | null
          position?: string | null
          public_profile?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          bio?: string | null
          birth_date?: string | null
          consent_date?: string | null
          consent_document_path?: string | null
          consent_given_by?: string | null
          consent_scope?: string | null
          created_at?: string
          first_name?: string
          height_cm?: number | null
          id?: string
          is_demo?: boolean
          is_minor?: boolean
          last_name?: string
          photo_consent?: Database["public"]["Enums"]["consent_status"]
          photo_path?: string | null
          position?: string | null
          public_profile?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          role?: Database["public"]["Enums"]["app_role"] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"] | null
          updated_at?: string
        }
        Relationships: []
      }
      seasons: {
        Row: {
          created_at: string
          ends_on: string | null
          id: string
          is_current: boolean
          is_demo: boolean
          name: string
          starts_on: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_on?: string | null
          id?: string
          is_current?: boolean
          is_demo?: boolean
          name: string
          starts_on?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_on?: string | null
          id?: string
          is_current?: boolean
          is_demo?: boolean
          name?: string
          starts_on?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string | null
          club_name: string
          email: string | null
          enrollment_info: string | null
          founded_year: number | null
          home_venue: string | null
          id: number
          phone: string | null
          social_links: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          club_name?: string
          email?: string | null
          enrollment_info?: string | null
          founded_year?: number | null
          home_venue?: string | null
          id?: number
          phone?: string | null
          social_links?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          address?: string | null
          club_name?: string
          email?: string | null
          enrollment_info?: string | null
          founded_year?: number | null
          home_venue?: string | null
          id?: number
          phone?: string | null
          social_links?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      sponsors: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          id: string
          is_demo: boolean
          logo_path: string | null
          name: string
          sort_order: number
          tier: Database["public"]["Enums"]["sponsor_tier"]
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          is_demo?: boolean
          logo_path?: string | null
          name: string
          sort_order?: number
          tier?: Database["public"]["Enums"]["sponsor_tier"]
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          is_demo?: boolean
          logo_path?: string | null
          name?: string
          sort_order?: number
          tier?: Database["public"]["Enums"]["sponsor_tier"]
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      staff_members: {
        Row: {
          bio: string | null
          created_at: string
          full_name: string
          id: string
          is_demo: boolean
          photo_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          full_name: string
          id?: string
          is_demo?: boolean
          photo_path?: string | null
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          full_name?: string
          id?: string
          is_demo?: boolean
          photo_path?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      standings_entries: {
        Row: {
          competition_id: string
          id: string
          is_demo: boolean
          is_our_team: boolean
          league_points: number
          losses: number
          played: number
          points_against: number
          points_for: number
          position: number
          team_name: string
          updated_at: string
          wins: number
        }
        ComputedFields: never
        Insert: {
          competition_id: string
          id?: string
          is_demo?: boolean
          is_our_team?: boolean
          league_points?: number
          losses?: number
          played?: number
          points_against?: number
          points_for?: number
          position: number
          team_name: string
          updated_at?: string
          wins?: number
        }
        Update: {
          competition_id?: string
          id?: string
          is_demo?: boolean
          is_our_team?: boolean
          league_points?: number
          losses?: number
          played?: number
          points_against?: number
          points_for?: number
          position?: number
          team_name?: string
          updated_at?: string
          wins?: number
        }
        Relationships: [
          {
            foreignKeyName: "standings_entries_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      team_players: {
        Row: {
          is_captain: boolean
          jersey_number: number | null
          player_id: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          is_captain?: boolean
          jersey_number?: number | null
          player_id: string
          team_id: string
        }
        Update: {
          is_captain?: boolean
          jersey_number?: number | null
          player_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "public_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_records"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "team_players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_staff: {
        Row: {
          role_title: string
          sort_order: number
          staff_id: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          role_title: string
          sort_order?: number
          staff_id: string
          team_id: string
        }
        Update: {
          role_title?: string
          sort_order?: number
          staff_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_staff_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_staff_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_records"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "team_staff_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          category_id: string
          cover_image_path: string | null
          created_at: string
          description: string | null
          id: string
          is_demo: boolean
          is_primary: boolean
          name: string
          season_id: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          cover_image_path?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_demo?: boolean
          is_primary?: boolean
          name: string
          season_id: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category_id?: string
          cover_image_path?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_demo?: boolean
          is_primary?: boolean
          name?: string
          season_id?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      venues: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          id: string
          is_demo: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      next_primary_match: {
        Row: {
          competition_id: string | null
          created_at: string | null
          id: string | null
          is_demo: boolean | null
          is_home: boolean | null
          notes: string | null
          opponent_id: string | null
          opponent_score: number | null
          our_score: number | null
          quarter_scores: Json | null
          round: string | null
          starts_at: string | null
          status: Database["public"]["Enums"]["match_status"] | null
          team_id: string | null
          ticket_url: string | null
          updated_at: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "matches_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "opponents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_records"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "matches_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      public_players: {
        Row: {
          bio: string | null
          first_name: string | null
          height_cm: number | null
          id: string | null
          is_demo: boolean | null
          is_minor: boolean | null
          last_name: string | null
          photo_path: string | null
          position: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: never
          first_name?: string | null
          height_cm?: number | null
          id?: string | null
          is_demo?: boolean | null
          is_minor?: boolean | null
          last_name?: never
          photo_path?: never
          position?: string | null
          slug?: string | null
        }
        Update: {
          bio?: never
          first_name?: string | null
          height_cm?: number | null
          id?: string | null
          is_demo?: boolean | null
          is_minor?: boolean | null
          last_name?: never
          photo_path?: never
          position?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      public_roster: {
        Row: {
          is_captain: boolean | null
          jersey_number: number | null
          player_id: string | null
          team_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "team_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_players_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "public_players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "team_records"
            referencedColumns: ["team_id"]
          },
          {
            foreignKeyName: "team_players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_records: {
        Row: {
          away_wins: number | null
          home_wins: number | null
          losses: number | null
          played: number | null
          point_diff: number | null
          points_against: number | null
          points_for: number | null
          team_id: string | null
          wins: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: { roles: Database["public"]["Enums"]["app_role"][] }
        Returns: boolean
      }
      is_editor: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "urednik" | "fotograf"
      competition_kind: "liga" | "kup" | "turnir" | "prijateljska"
      consent_status: "none" | "pending" | "granted" | "revoked"
      match_status:
        | "scheduled"
        | "live"
        | "finished"
        | "postponed"
        | "cancelled"
      publish_status: "draft" | "published" | "archived"
      sponsor_tier: "generalni" | "zlatni" | "srebrni" | "partner" | "medijski"
      subscriber_status: "pending" | "confirmed" | "unsubscribed"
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
      app_role: ["admin", "urednik", "fotograf"],
      competition_kind: ["liga", "kup", "turnir", "prijateljska"],
      consent_status: ["none", "pending", "granted", "revoked"],
      match_status: ["scheduled", "live", "finished", "postponed", "cancelled"],
      publish_status: ["draft", "published", "archived"],
      sponsor_tier: ["generalni", "zlatni", "srebrni", "partner", "medijski"],
      subscriber_status: ["pending", "confirmed", "unsubscribed"],
    },
  },
} as const
