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
      abandoned_carts: {
        Row: {
          account_type: string | null
          cart_signature: string
          cart_value: number
          contact_email: string | null
          contact_phone: string | null
          coupon_code: string | null
          coupon_expires_at: string | null
          created_at: string
          customer_name: string | null
          first_reminder_at: string | null
          id: string
          item_count: number
          items: NonNullable<Json>
          last_activity_at: string
          recovered_at: string | null
          recovered_order_id: string | null
          second_reminder_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string | null
          cart_signature: string
          cart_value?: number
          contact_email?: string | null
          contact_phone?: string | null
          coupon_code?: string | null
          coupon_expires_at?: string | null
          created_at?: string
          customer_name?: string | null
          first_reminder_at?: string | null
          id?: string
          item_count?: number
          items?: NonNullable<Json>
          last_activity_at?: string
          recovered_at?: string | null
          recovered_order_id?: string | null
          second_reminder_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_type?: string | null
          cart_signature?: string
          cart_value?: number
          contact_email?: string | null
          contact_phone?: string | null
          coupon_code?: string | null
          coupon_expires_at?: string | null
          created_at?: string
          customer_name?: string | null
          first_reminder_at?: string | null
          id?: string
          item_count?: number
          items?: NonNullable<Json>
          last_activity_at?: string
          recovered_at?: string | null
          recovered_order_id?: string | null
          second_reminder_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "abandoned_carts_recovered_order_id_fkey"
            columns: ["recovered_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      addresses: {
        Row: {
          city: string
          created_at: string
          district: string | null
          full_name: string
          id: string
          is_default: boolean
          label: string | null
          landmark: string | null
          line1: string
          line2: string | null
          phone: string
          pincode: string
          state: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          district?: string | null
          full_name: string
          id?: string
          is_default?: boolean
          label?: string | null
          landmark?: string | null
          line1: string
          line2?: string | null
          phone: string
          pincode: string
          state: string
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string
          created_at?: string
          district?: string | null
          full_name?: string
          id?: string
          is_default?: boolean
          label?: string | null
          landmark?: string | null
          line1?: string
          line2?: string | null
          phone?: string
          pincode?: string
          state?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_bulk_history: {
        Row: {
          action: string
          actor_email: string | null
          archived_at: string | null
          category_name: string | null
          created_at: string
          created_by: string | null
          details: NonNullable<Json>
          failed: number
          file_name: string
          id: string
          products_processed: number
          skipped: number
          status: string
          successful: number
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          archived_at?: string | null
          category_name?: string | null
          created_at?: string
          created_by?: string | null
          details?: NonNullable<Json>
          failed?: number
          file_name: string
          id?: string
          products_processed?: number
          skipped?: number
          status: string
          successful?: number
        }
        Update: {
          action?: string
          actor_email?: string | null
          archived_at?: string | null
          category_name?: string | null
          created_at?: string
          created_by?: string | null
          details?: NonNullable<Json>
          failed?: number
          file_name?: string
          id?: string
          products_processed?: number
          skipped?: number
          status?: string
          successful?: number
        }
        Relationships: []
      }
      admin_import_batches: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: string
          rolled_back_at: string | null
          rolled_back_by: string | null
          row_count: number
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          rolled_back_at?: string | null
          rolled_back_by?: string | null
          row_count?: number
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          rolled_back_at?: string | null
          rolled_back_by?: string | null
          row_count?: number
          status?: string
        }
        Relationships: []
      }
      admin_import_items: {
        Row: {
          batch_id: string
          created_at: string
          family_id: string
          id: string
          product_id: string
          sku: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string
          family_id: string
          id?: string
          product_id: string
          sku: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          family_id?: string
          id?: string
          product_id?: string
          sku?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_import_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "admin_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_import_items_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_import_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_permissions: {
        Row: {
          key: string
          label: string
          module: string
        }
        ComputedFields: never
        Insert: {
          key: string
          label: string
          module: string
        }
        Update: {
          key?: string
          label?: string
          module?: string
        }
        Relationships: []
      }
      admin_role_permissions: {
        Row: {
          permission_key: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          permission_key: string
          role_id: string
        }
        Update: {
          permission_key?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_role_permissions_permission_key_fkey"
            columns: ["permission_key"]
            isOneToOne: false
            referencedRelation: "admin_permissions"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "admin_role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "admin_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_system: boolean
          key: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_system?: boolean
          key: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_system?: boolean
          key?: string
          name?: string
        }
        Relationships: []
      }
      admin_user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          role_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "admin_roles"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_commission_items: {
        Row: {
          affiliate_id: string
          amount: number
          commission_id: string
          commission_kind: string
          commission_value: number
          created_at: string
          eligible_amount: number
          id: string
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          amount?: number
          commission_id: string
          commission_kind?: string
          commission_value?: number
          created_at?: string
          eligible_amount?: number
          id?: string
          order_id: string
          product_id?: string | null
          product_name: string
          quantity?: number
          unit_price?: number
          updated_at?: string
        }
        Update: {
          affiliate_id?: string
          amount?: number
          commission_id?: string
          commission_kind?: string
          commission_value?: number
          created_at?: string
          eligible_amount?: number
          id?: string
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_commission_items_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commission_items_commission_id_fkey"
            columns: ["commission_id"]
            isOneToOne: false
            referencedRelation: "affiliate_commissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commission_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commission_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_commissions: {
        Row: {
          affiliate_id: string
          amount: number
          approved_at: string | null
          commission_kind: Database["public"]["Enums"]["commission_kind"]
          commission_value: number
          created_at: string
          eligible_amount: number
          id: string
          order_id: string | null
          order_number: string | null
          order_total: number
          paid_at: string | null
          reason: string | null
          referral_id: string | null
          status: Database["public"]["Enums"]["commission_status"]
          updated_at: string
          withdrawal_id: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          amount?: number
          approved_at?: string | null
          commission_kind: Database["public"]["Enums"]["commission_kind"]
          commission_value: number
          created_at?: string
          eligible_amount?: number
          id?: string
          order_id?: string | null
          order_number?: string | null
          order_total?: number
          paid_at?: string | null
          reason?: string | null
          referral_id?: string | null
          status?: Database["public"]["Enums"]["commission_status"]
          updated_at?: string
          withdrawal_id?: string | null
        }
        Update: {
          affiliate_id?: string
          amount?: number
          approved_at?: string | null
          commission_kind?: Database["public"]["Enums"]["commission_kind"]
          commission_value?: number
          created_at?: string
          eligible_amount?: number
          id?: string
          order_id?: string | null
          order_number?: string | null
          order_total?: number
          paid_at?: string | null
          reason?: string | null
          referral_id?: string | null
          status?: Database["public"]["Enums"]["commission_status"]
          updated_at?: string
          withdrawal_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_commissions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commissions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commissions_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "affiliate_referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          affiliate_id: string | null
          created_at: string
          detail: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          affiliate_id?: string | null
          created_at?: string
          detail?: NonNullable<Json>
          id?: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          affiliate_id?: string | null
          created_at?: string
          detail?: NonNullable<Json>
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_logs_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_product_clicks: {
        Row: {
          affiliate_id: string
          created_at: string
          id: string
          ip: string | null
          landing_path: string | null
          product_id: string | null
          referrer: string | null
          source: string | null
          user_agent: string | null
          user_id: string | null
          visitor_id: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          created_at?: string
          id?: string
          ip?: string | null
          landing_path?: string | null
          product_id?: string | null
          referrer?: string | null
          source?: string | null
          user_agent?: string | null
          user_id?: string | null
          visitor_id?: string | null
        }
        Update: {
          affiliate_id?: string
          created_at?: string
          id?: string
          ip?: string | null
          landing_path?: string | null
          product_id?: string | null
          referrer?: string | null
          source?: string | null
          user_agent?: string | null
          user_id?: string | null
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_product_clicks_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_product_clicks_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_referrals: {
        Row: {
          affiliate_id: string
          converted_at: string | null
          created_at: string
          expires_at: string
          first_seen_at: string
          id: string
          ip: string | null
          landing_path: string | null
          product_id: string | null
          referrer: string | null
          user_agent: string | null
          user_id: string | null
          visitor_id: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          converted_at?: string | null
          created_at?: string
          expires_at: string
          first_seen_at?: string
          id?: string
          ip?: string | null
          landing_path?: string | null
          product_id?: string | null
          referrer?: string | null
          user_agent?: string | null
          user_id?: string | null
          visitor_id?: string | null
        }
        Update: {
          affiliate_id?: string
          converted_at?: string | null
          created_at?: string
          expires_at?: string
          first_seen_at?: string
          id?: string
          ip?: string | null
          landing_path?: string | null
          product_id?: string | null
          referrer?: string | null
          user_agent?: string | null
          user_id?: string | null
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_referrals_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_referrals_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_settings: {
        Row: {
          attribution_days: number
          auto_approve_affiliates: boolean
          auto_approve_commission_on_delivery: boolean
          cookie_days: number
          created_at: string
          default_commission_kind: Database["public"]["Enums"]["commission_kind"]
          default_commission_value: number
          enabled: boolean
          exclude_shipping: boolean
          id: boolean
          min_payout: number
          program_commissions: NonNullable<Json>
          terms: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attribution_days?: number
          auto_approve_affiliates?: boolean
          auto_approve_commission_on_delivery?: boolean
          cookie_days?: number
          created_at?: string
          default_commission_kind?: Database["public"]["Enums"]["commission_kind"]
          default_commission_value?: number
          enabled?: boolean
          exclude_shipping?: boolean
          id?: boolean
          min_payout?: number
          program_commissions?: NonNullable<Json>
          terms?: string | null
          updated_at?: string
        }
        Update: {
          attribution_days?: number
          auto_approve_affiliates?: boolean
          auto_approve_commission_on_delivery?: boolean
          cookie_days?: number
          created_at?: string
          default_commission_kind?: Database["public"]["Enums"]["commission_kind"]
          default_commission_value?: number
          enabled?: boolean
          exclude_shipping?: boolean
          id?: boolean
          min_payout?: number
          program_commissions?: NonNullable<Json>
          terms?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      affiliate_withdrawals: {
        Row: {
          admin_note: string | null
          affiliate_id: string
          amount: number
          created_at: string
          id: string
          method: string
          payout_snapshot: NonNullable<Json>
          processed_at: string | null
          processed_by: string | null
          reference: string | null
          status: Database["public"]["Enums"]["withdrawal_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          affiliate_id: string
          amount: number
          created_at?: string
          id?: string
          method?: string
          payout_snapshot?: NonNullable<Json>
          processed_at?: string | null
          processed_by?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          affiliate_id?: string
          amount?: number
          created_at?: string
          id?: string
          method?: string
          payout_snapshot?: NonNullable<Json>
          processed_at?: string | null
          processed_by?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_withdrawals_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliates: {
        Row: {
          address: string | null
          admin_notes: string | null
          approved_at: string | null
          approved_by: string | null
          city: string | null
          code: string
          commission_kind: Database["public"]["Enums"]["commission_kind"] | null
          commission_value: number | null
          company: string | null
          created_at: string
          email: string
          full_name: string
          gstin: string | null
          id: string
          mobile: string
          notes: string | null
          pan: string | null
          payout_account_name: string | null
          payout_account_number: string | null
          payout_bank: string | null
          payout_ifsc: string | null
          payout_method: string
          payout_upi: string | null
          pincode: string | null
          program: string
          state: string | null
          status: Database["public"]["Enums"]["affiliate_status"]
          updated_at: string
          user_id: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          city?: string | null
          code: string
          commission_kind?:
            | Database["public"]["Enums"]["commission_kind"]
            | null
          commission_value?: number | null
          company?: string | null
          created_at?: string
          email: string
          full_name: string
          gstin?: string | null
          id?: string
          mobile: string
          notes?: string | null
          pan?: string | null
          payout_account_name?: string | null
          payout_account_number?: string | null
          payout_bank?: string | null
          payout_ifsc?: string | null
          payout_method?: string
          payout_upi?: string | null
          pincode?: string | null
          program?: string
          state?: string | null
          status?: Database["public"]["Enums"]["affiliate_status"]
          updated_at?: string
          user_id?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          approved_at?: string | null
          approved_by?: string | null
          city?: string | null
          code?: string
          commission_kind?:
            | Database["public"]["Enums"]["commission_kind"]
            | null
          commission_value?: number | null
          company?: string | null
          created_at?: string
          email?: string
          full_name?: string
          gstin?: string | null
          id?: string
          mobile?: string
          notes?: string | null
          pan?: string | null
          payout_account_name?: string | null
          payout_account_number?: string | null
          payout_bank?: string | null
          payout_ifsc?: string | null
          payout_method?: string
          payout_upi?: string | null
          pincode?: string | null
          program?: string
          state?: string | null
          status?: Database["public"]["Enums"]["affiliate_status"]
          updated_at?: string
          user_id?: string | null
          website?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_email: string | null
          actor_user_id: string | null
          after: Json | null
          before: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          ip: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_user_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip?: string | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_user_id?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      auth_login_attempts: {
        Row: {
          created_at: string
          id: string
          identifier: string
          ip: string | null
          method: string
          reason: string | null
          success: boolean
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          identifier: string
          ip?: string | null
          method?: string
          reason?: string | null
          success?: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          identifier?: string
          ip?: string | null
          method?: string
          reason?: string | null
          success?: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      auth_otp_challenges: {
        Row: {
          attempts: number
          channel: string
          code_hash: string
          consumed_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          phone: string | null
          purpose: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          channel?: string
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          phone?: string | null
          purpose?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          attempts?: number
          channel?: string
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          phone?: string | null
          purpose?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author: string
          body: NonNullable<Json>
          category: string
          cover_url: string | null
          created_at: string
          excerpt: string
          id: string
          is_published: boolean
          published_at: string
          read_minutes: number
          slug: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          body?: NonNullable<Json>
          category?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          is_published?: boolean
          published_at?: string
          read_minutes?: number
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          body?: NonNullable<Json>
          category?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string
          id?: string
          is_published?: boolean
          published_at?: string
          read_minutes?: number
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      career_applications: {
        Row: {
          city: string | null
          consent_at: string | null
          created_at: string
          email: string
          experience: string | null
          full_name: string
          id: string
          message: string | null
          phone: string
          program_id: string | null
          program_title: string
          qualification: string | null
          resume_path: string | null
          resume_url: string | null
          state: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          consent_at?: string | null
          created_at?: string
          email: string
          experience?: string | null
          full_name: string
          id?: string
          message?: string | null
          phone: string
          program_id?: string | null
          program_title: string
          qualification?: string | null
          resume_path?: string | null
          resume_url?: string | null
          state?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          city?: string | null
          consent_at?: string | null
          created_at?: string
          email?: string
          experience?: string | null
          full_name?: string
          id?: string
          message?: string | null
          phone?: string
          program_id?: string | null
          program_title?: string
          qualification?: string | null
          resume_path?: string | null
          resume_url?: string | null
          state?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "career_applications_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "career_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      career_programs: {
        Row: {
          age_criteria: string | null
          apply_email: string | null
          apply_url: string | null
          closes_at: string | null
          created_at: string
          department: string | null
          description: string
          details: string | null
          eligibility: string | null
          employment_type: string | null
          experience: string | null
          id: string
          is_published: boolean
          kind: string
          location: string | null
          requirements: string | null
          responsibilities: string | null
          reward: string | null
          salary_range: string | null
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age_criteria?: string | null
          apply_email?: string | null
          apply_url?: string | null
          closes_at?: string | null
          created_at?: string
          department?: string | null
          description?: string
          details?: string | null
          eligibility?: string | null
          employment_type?: string | null
          experience?: string | null
          id?: string
          is_published?: boolean
          kind?: string
          location?: string | null
          requirements?: string | null
          responsibilities?: string | null
          reward?: string | null
          salary_range?: string | null
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          age_criteria?: string | null
          apply_email?: string | null
          apply_url?: string | null
          closes_at?: string | null
          created_at?: string
          department?: string | null
          description?: string
          details?: string | null
          eligibility?: string | null
          employment_type?: string | null
          experience?: string | null
          id?: string
          is_published?: boolean
          kind?: string
          location?: string | null
          requirements?: string | null
          responsibilities?: string | null
          reward?: string | null
          salary_range?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_reminders: {
        Row: {
          cart_signature: string
          coupon_code: string | null
          id: string
          sent_at: string
          stage: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cart_signature: string
          coupon_code?: string | null
          id?: string
          sent_at?: string
          stage: string
          user_id: string
        }
        Update: {
          cart_signature?: string
          coupon_code?: string | null
          id?: string
          sent_at?: string
          stage?: string
          user_id?: string
        }
        Relationships: []
      }
      catalog_options: {
        Row: {
          active: boolean
          archived_at: string | null
          code: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          kind: string
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          archived_at?: string | null
          code?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          kind: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          archived_at?: string | null
          code?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          kind?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          name: string
          parent_group: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          name: string
          parent_group: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
          parent_group?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      cms_blocks: {
        Row: {
          active: boolean
          archived_at: string | null
          created_at: string
          ends_at: string | null
          id: string
          key: string
          payload: NonNullable<Json>
          sort_order: number
          starts_at: string | null
          title: string | null
          type: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          archived_at?: string | null
          created_at?: string
          ends_at?: string | null
          id?: string
          key: string
          payload?: NonNullable<Json>
          sort_order?: number
          starts_at?: string | null
          title?: string | null
          type: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          active?: boolean
          archived_at?: string | null
          created_at?: string
          ends_at?: string | null
          id?: string
          key?: string
          payload?: NonNullable<Json>
          sort_order?: number
          starts_at?: string | null
          title?: string | null
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      coupon_redemptions: {
        Row: {
          coupon_id: string
          created_at: string
          discount_amount: number
          id: string
          order_id: string | null
          reversed_at: string | null
          reversed_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: string
          created_at?: string
          discount_amount: number
          id?: string
          order_id?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          user_id: string
        }
        Update: {
          coupon_id?: string
          created_at?: string
          discount_amount?: number
          id?: string
          order_id?: string | null
          reversed_at?: string | null
          reversed_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          active: boolean
          archived_at: string | null
          code: string
          created_at: string
          created_by: string | null
          description: string | null
          eligible_roles: string[]
          expires_at: string | null
          id: string
          max_discount: number | null
          min_order_value: number
          per_user_limit: number
          starts_at: string | null
          times_used: number
          type: Database["public"]["Enums"]["coupon_type"]
          updated_at: string
          usage_limit: number | null
          value: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          archived_at?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          eligible_roles?: string[]
          expires_at?: string | null
          id?: string
          max_discount?: number | null
          min_order_value?: number
          per_user_limit?: number
          starts_at?: string | null
          times_used?: number
          type: Database["public"]["Enums"]["coupon_type"]
          updated_at?: string
          usage_limit?: number | null
          value: number
        }
        Update: {
          active?: boolean
          archived_at?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          eligible_roles?: string[]
          expires_at?: string | null
          id?: string
          max_discount?: number | null
          min_order_value?: number
          per_user_limit?: number
          starts_at?: string | null
          times_used?: number
          type?: Database["public"]["Enums"]["coupon_type"]
          updated_at?: string
          usage_limit?: number | null
          value?: number
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          category: string
          created_at: string
          id: string
          is_published: boolean
          question: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          category?: string
          created_at?: string
          id?: string
          is_published?: boolean
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      integrations: {
        Row: {
          config_public: NonNullable<Json>
          config_secret_ciphertext: string | null
          created_at: string
          enabled: boolean
          last_sync_at: string | null
          last_sync_summary: Json | null
          last_test_message: string | null
          last_tested_at: string | null
          provider: string
          secret_masked: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          config_public?: NonNullable<Json>
          config_secret_ciphertext?: string | null
          created_at?: string
          enabled?: boolean
          last_sync_at?: string | null
          last_sync_summary?: Json | null
          last_test_message?: string | null
          last_tested_at?: string | null
          provider: string
          secret_masked?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          config_public?: NonNullable<Json>
          config_secret_ciphertext?: string | null
          created_at?: string
          enabled?: boolean
          last_sync_at?: string | null
          last_sync_summary?: Json | null
          last_test_message?: string | null
          last_tested_at?: string | null
          provider?: string
          secret_masked?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      inventory_ledger: {
        Row: {
          actor_user_id: string | null
          created_at: string
          delta: number
          id: string
          quantity_after: number
          reason: string
          reference_id: string | null
          reference_type: string | null
          sku: string
          source: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          actor_user_id?: string | null
          created_at?: string
          delta: number
          id?: string
          quantity_after: number
          reason: string
          reference_id?: string | null
          reference_type?: string | null
          sku: string
          source?: string
          variant_id: string
        }
        Update: {
          actor_user_id?: string | null
          created_at?: string
          delta?: number
          id?: string
          quantity_after?: number
          reason?: string
          reference_id?: string | null
          reference_type?: string | null
          sku?: string
          source?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_ledger_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_ledger_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "public_product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_campaigns: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          ends_at: string | null
          id: string
          kind: string
          name: string
          payload: NonNullable<Json>
          starts_at: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          kind: string
          name: string
          payload?: NonNullable<Json>
          starts_at?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          name?: string
          payload?: NonNullable<Json>
          starts_at?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          created_at: string
          folder: string
          id: string
          mime_type: string | null
          name: string
          path: string
          size_bytes: number | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          folder?: string
          id?: string
          mime_type?: string | null
          name: string
          path: string
          size_bytes?: number | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          folder?: string
          id?: string
          mime_type?: string | null
          name?: string
          path?: string
          size_bytes?: number | null
          uploaded_by?: string | null
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
          unsubscribed_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      notification_log: {
        Row: {
          channel: string
          created_at: string
          id: string
          kind: string
          provider_message: string | null
          recipient_masked: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          id?: string
          kind: string
          provider_message?: string | null
          recipient_masked?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          id?: string
          kind?: string
          provider_message?: string | null
          recipient_masked?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      notification_queue: {
        Row: {
          attempts: number
          body: string | null
          channel: string
          created_at: string
          id: string
          payload: NonNullable<Json>
          provider: string | null
          provider_message: string | null
          recipient: string
          related_id: string | null
          related_type: string | null
          sent_at: string | null
          status: string
          subject: string | null
          template: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          body?: string | null
          channel: string
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          provider?: string | null
          provider_message?: string | null
          recipient: string
          related_id?: string | null
          related_type?: string | null
          sent_at?: string | null
          status?: string
          subject?: string | null
          template: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          attempts?: number
          body?: string | null
          channel?: string
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          provider?: string | null
          provider_message?: string | null
          recipient?: string
          related_id?: string | null
          related_type?: string | null
          sent_at?: string | null
          status?: string
          subject?: string | null
          template?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          price: number
          product_id: string | null
          product_name: string
          product_snapshot: NonNullable<Json>
          quantity: number
          sku: string | null
          stock_pcs: number | null
          variant_attributes: NonNullable<Json>
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          price: number
          product_id?: string | null
          product_name: string
          product_snapshot?: NonNullable<Json>
          quantity: number
          sku?: string | null
          stock_pcs?: number | null
          variant_attributes?: NonNullable<Json>
          variant_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          price?: number
          product_id?: string | null
          product_name?: string
          product_snapshot?: NonNullable<Json>
          quantity?: number
          sku?: string | null
          stock_pcs?: number | null
          variant_attributes?: NonNullable<Json>
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "public_product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          actor_user_id: string | null
          created_at: string
          from_status: string | null
          id: string
          note: string | null
          order_id: string
          to_status: string
        }
        ComputedFields: never
        Insert: {
          actor_user_id?: string | null
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string | null
          order_id: string
          to_status: string
        }
        Update: {
          actor_user_id?: string | null
          created_at?: string
          from_status?: string | null
          id?: string
          note?: string | null
          order_id?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          awb_code: string | null
          city: string
          courier_name: string | null
          created_at: string
          discount: number
          discount_code: string | null
          email: string | null
          full_name: string
          id: string
          order_number: string
          payment_method: string
          payment_provider_order_id: string | null
          payment_provider_payment_id: string | null
          payment_status: string
          phone: string
          pincode: string
          shipment_id: string | null
          shipment_provider: string | null
          shipment_status: string | null
          shipment_synced_at: string | null
          shipping: number
          state: string
          status: string
          subtotal: number
          total: number
          tracking_url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          awb_code?: string | null
          city: string
          courier_name?: string | null
          created_at?: string
          discount?: number
          discount_code?: string | null
          email?: string | null
          full_name: string
          id?: string
          order_number?: string
          payment_method?: string
          payment_provider_order_id?: string | null
          payment_provider_payment_id?: string | null
          payment_status?: string
          phone: string
          pincode: string
          shipment_id?: string | null
          shipment_provider?: string | null
          shipment_status?: string | null
          shipment_synced_at?: string | null
          shipping?: number
          state: string
          status?: string
          subtotal: number
          total: number
          tracking_url?: string | null
          user_id: string
        }
        Update: {
          address?: string
          awb_code?: string | null
          city?: string
          courier_name?: string | null
          created_at?: string
          discount?: number
          discount_code?: string | null
          email?: string | null
          full_name?: string
          id?: string
          order_number?: string
          payment_method?: string
          payment_provider_order_id?: string | null
          payment_provider_payment_id?: string | null
          payment_status?: string
          phone?: string
          pincode?: string
          shipment_id?: string | null
          shipment_provider?: string | null
          shipment_status?: string | null
          shipment_synced_at?: string | null
          shipping?: number
          state?: string
          status?: string
          subtotal?: number
          total?: number
          tracking_url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      partner_applications: {
        Row: {
          address: string | null
          admin_notes: string | null
          business_name: string | null
          business_type: string | null
          cin: string | null
          city: string | null
          company_registration_url: string | null
          created_at: string
          distribution_area: string | null
          email: string
          existing_brands: string | null
          expected_monthly_purchase: string | null
          extra: Json | null
          full_name: string
          gst_certificate_url: string | null
          gstin: string | null
          id: string
          mobile: string
          monthly_purchase_volume: string | null
          owner_name: string | null
          pan: string | null
          partner_type: Database["public"]["Enums"]["partner_type"]
          pincode: string | null
          product_categories: string[] | null
          reviewed_at: string | null
          reviewed_by: string | null
          sales_team_size: string | null
          shop_license_url: string | null
          state: string | null
          status: Database["public"]["Enums"]["application_status"]
          trade_license_url: string | null
          updated_at: string
          user_id: string | null
          warehouse_capacity: string | null
          years_in_business: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admin_notes?: string | null
          business_name?: string | null
          business_type?: string | null
          cin?: string | null
          city?: string | null
          company_registration_url?: string | null
          created_at?: string
          distribution_area?: string | null
          email: string
          existing_brands?: string | null
          expected_monthly_purchase?: string | null
          extra?: Json | null
          full_name: string
          gst_certificate_url?: string | null
          gstin?: string | null
          id?: string
          mobile: string
          monthly_purchase_volume?: string | null
          owner_name?: string | null
          pan?: string | null
          partner_type: Database["public"]["Enums"]["partner_type"]
          pincode?: string | null
          product_categories?: string[] | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sales_team_size?: string | null
          shop_license_url?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          trade_license_url?: string | null
          updated_at?: string
          user_id?: string | null
          warehouse_capacity?: string | null
          years_in_business?: string | null
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          business_name?: string | null
          business_type?: string | null
          cin?: string | null
          city?: string | null
          company_registration_url?: string | null
          created_at?: string
          distribution_area?: string | null
          email?: string
          existing_brands?: string | null
          expected_monthly_purchase?: string | null
          extra?: Json | null
          full_name?: string
          gst_certificate_url?: string | null
          gstin?: string | null
          id?: string
          mobile?: string
          monthly_purchase_volume?: string | null
          owner_name?: string | null
          pan?: string | null
          partner_type?: Database["public"]["Enums"]["partner_type"]
          pincode?: string | null
          product_categories?: string[] | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sales_team_size?: string | null
          shop_license_url?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          trade_license_url?: string | null
          updated_at?: string
          user_id?: string | null
          warehouse_capacity?: string | null
          years_in_business?: string | null
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          amount: number | null
          checkout_host: string | null
          created_at: string
          currency: string
          endpoint: string | null
          environment: string | null
          http_method: string | null
          http_status: number | null
          id: string
          merchant_txn_id: string | null
          ok: boolean
          order_id: string | null
          payment_state: string | null
          provider: string
          provider_code: string | null
          provider_message: string | null
          stage: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          checkout_host?: string | null
          created_at?: string
          currency?: string
          endpoint?: string | null
          environment?: string | null
          http_method?: string | null
          http_status?: number | null
          id?: string
          merchant_txn_id?: string | null
          ok?: boolean
          order_id?: string | null
          payment_state?: string | null
          provider?: string
          provider_code?: string | null
          provider_message?: string | null
          stage: string
        }
        Update: {
          amount?: number | null
          checkout_host?: string | null
          created_at?: string
          currency?: string
          endpoint?: string | null
          environment?: string | null
          http_method?: string | null
          http_status?: number | null
          id?: string
          merchant_txn_id?: string | null
          ok?: boolean
          order_id?: string | null
          payment_state?: string | null
          provider?: string
          provider_code?: string | null
          provider_message?: string | null
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_gateways: {
        Row: {
          config_public: NonNullable<Json>
          config_secret_ciphertext: string | null
          connected_at: string | null
          enabled: boolean
          mode: string
          provider: string
          secret_last4: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          config_public?: NonNullable<Json>
          config_secret_ciphertext?: string | null
          connected_at?: string | null
          enabled?: boolean
          mode?: string
          provider: string
          secret_last4?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          config_public?: NonNullable<Json>
          config_secret_ciphertext?: string | null
          connected_at?: string | null
          enabled?: boolean
          mode?: string
          provider?: string
          secret_last4?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      product_families: {
        Row: {
          affiliate_commission_kind: string
          affiliate_commission_value: number | null
          affiliate_enabled: boolean
          affiliate_max_commission: number | null
          archived_at: string | null
          body_type: string | null
          brand: string
          category_id: string | null
          color_temp: string | null
          created_at: string
          description: string | null
          dim_h: number | null
          dim_l: number | null
          dim_w: number | null
          estimated_shipping_days: number | null
          features: NonNullable<Json>
          frequently_bought_category: string | null
          id: string
          image_seed: string | null
          is_bestseller: boolean
          is_featured: boolean
          is_new: boolean
          is_published: boolean
          is_sale: boolean
          legacy_product_id: string | null
          main_sku: string
          material: string | null
          max_mrp: number | null
          max_price: number | null
          meta_description: string | null
          meta_image_url: string | null
          meta_title: string | null
          min_mrp: number | null
          min_price: number | null
          model: string | null
          name: string
          rating: number
          refund_note: string | null
          refundable: boolean
          review_count: number
          shipping_cost: number
          shipping_cost_per_quantity: boolean
          shipping_type: string
          short_description: string | null
          size: string | null
          slug: string
          specification_pdf_url: string | null
          specifications: NonNullable<Json>
          total_stock: number
          unit: string
          updated_at: string
          video_provider: string | null
          video_url: string | null
          visible_customer: boolean
          visible_distributor: boolean
          visible_retailer: boolean
          warranty: string | null
          wattage: string | null
          weight_g: number | null
        }
        ComputedFields: never
        Insert: {
          affiliate_commission_kind?: string
          affiliate_commission_value?: number | null
          affiliate_enabled?: boolean
          affiliate_max_commission?: number | null
          archived_at?: string | null
          body_type?: string | null
          brand?: string
          category_id?: string | null
          color_temp?: string | null
          created_at?: string
          description?: string | null
          dim_h?: number | null
          dim_l?: number | null
          dim_w?: number | null
          estimated_shipping_days?: number | null
          features?: NonNullable<Json>
          frequently_bought_category?: string | null
          id?: string
          image_seed?: string | null
          is_bestseller?: boolean
          is_featured?: boolean
          is_new?: boolean
          is_published?: boolean
          is_sale?: boolean
          legacy_product_id?: string | null
          main_sku: string
          material?: string | null
          max_mrp?: number | null
          max_price?: number | null
          meta_description?: string | null
          meta_image_url?: string | null
          meta_title?: string | null
          min_mrp?: number | null
          min_price?: number | null
          model?: string | null
          name: string
          rating?: number
          refund_note?: string | null
          refundable?: boolean
          review_count?: number
          shipping_cost?: number
          shipping_cost_per_quantity?: boolean
          shipping_type?: string
          short_description?: string | null
          size?: string | null
          slug: string
          specification_pdf_url?: string | null
          specifications?: NonNullable<Json>
          total_stock?: number
          unit?: string
          updated_at?: string
          video_provider?: string | null
          video_url?: string | null
          visible_customer?: boolean
          visible_distributor?: boolean
          visible_retailer?: boolean
          warranty?: string | null
          wattage?: string | null
          weight_g?: number | null
        }
        Update: {
          affiliate_commission_kind?: string
          affiliate_commission_value?: number | null
          affiliate_enabled?: boolean
          affiliate_max_commission?: number | null
          archived_at?: string | null
          body_type?: string | null
          brand?: string
          category_id?: string | null
          color_temp?: string | null
          created_at?: string
          description?: string | null
          dim_h?: number | null
          dim_l?: number | null
          dim_w?: number | null
          estimated_shipping_days?: number | null
          features?: NonNullable<Json>
          frequently_bought_category?: string | null
          id?: string
          image_seed?: string | null
          is_bestseller?: boolean
          is_featured?: boolean
          is_new?: boolean
          is_published?: boolean
          is_sale?: boolean
          legacy_product_id?: string | null
          main_sku?: string
          material?: string | null
          max_mrp?: number | null
          max_price?: number | null
          meta_description?: string | null
          meta_image_url?: string | null
          meta_title?: string | null
          min_mrp?: number | null
          min_price?: number | null
          model?: string | null
          name?: string
          rating?: number
          refund_note?: string | null
          refundable?: boolean
          review_count?: number
          shipping_cost?: number
          shipping_cost_per_quantity?: boolean
          shipping_type?: string
          short_description?: string | null
          size?: string | null
          slug?: string
          specification_pdf_url?: string | null
          specifications?: NonNullable<Json>
          total_stock?: number
          unit?: string
          updated_at?: string
          video_provider?: string | null
          video_url?: string | null
          visible_customer?: boolean
          visible_distributor?: boolean
          visible_retailer?: boolean
          warranty?: string | null
          wattage?: string | null
          weight_g?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_families_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_families_legacy_product_id_fkey"
            columns: ["legacy_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt_text: string | null
          created_at: string
          family_id: string | null
          id: string
          image_url: string
          is_primary: boolean
          product_id: string | null
          sort_order: number
          updated_at: string
          variant_sku: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          family_id?: string | null
          id?: string
          image_url: string
          is_primary?: boolean
          product_id?: string | null
          sort_order?: number
          updated_at?: string
          variant_sku?: string | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          family_id?: string | null
          id?: string
          image_url?: string
          is_primary?: boolean
          product_id?: string | null
          sort_order?: number
          updated_at?: string
          variant_sku?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_images_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_related_families: {
        Row: {
          created_at: string
          family_id: string
          related_family_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_id: string
          related_family_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          family_id?: string
          related_family_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_related_families_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_related_families_related_family_id_fkey"
            columns: ["related_family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews: {
        Row: {
          author_name: string
          body: string
          created_at: string
          family_id: string | null
          id: string
          moderated_at: string | null
          moderated_by: string | null
          moderation_note: string | null
          product_id: string | null
          rating: number
          status: string
          title: string | null
          updated_at: string
          user_id: string | null
          verified_purchase: boolean
        }
        ComputedFields: never
        Insert: {
          author_name: string
          body: string
          created_at?: string
          family_id?: string | null
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_note?: string | null
          product_id?: string | null
          rating: number
          status?: string
          title?: string | null
          updated_at?: string
          user_id?: string | null
          verified_purchase?: boolean
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          family_id?: string | null
          id?: string
          moderated_at?: string | null
          moderated_by?: string | null
          moderation_note?: string | null
          product_id?: string | null
          rating?: number
          status?: string
          title?: string | null
          updated_at?: string
          user_id?: string | null
          verified_purchase?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variant_axes: {
        Row: {
          axis_key: string
          family_id: string
          id: string
          label: string
          sort_order: number
          values: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          axis_key: string
          family_id: string
          id?: string
          label: string
          sort_order?: number
          values?: NonNullable<Json>
        }
        Update: {
          axis_key?: string
          family_id?: string
          id?: string
          label?: string
          sort_order?: number
          values?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "product_variant_axes_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variant_buyer_setups: {
        Row: {
          axes: NonNullable<Json>
          buyer_type: string
          family_id: string
          updated_at: string
          variant_skus: string[]
        }
        ComputedFields: never
        Insert: {
          axes?: NonNullable<Json>
          buyer_type: string
          family_id: string
          updated_at?: string
          variant_skus?: string[]
        }
        Update: {
          axes?: NonNullable<Json>
          buyer_type?: string
          family_id?: string
          updated_at?: string
          variant_skus?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "product_variant_buyer_setups_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          archived_at: string | null
          attributes: NonNullable<Json>
          available_customer: boolean
          available_distributor: boolean
          available_retailer: boolean
          barcode: string | null
          created_at: string
          dim_h: number | null
          dim_l: number | null
          dim_w: number | null
          discount_pct: number | null
          distributor_dim_h: number | null
          distributor_dim_l: number | null
          distributor_dim_w: number | null
          distributor_discount_pct: number | null
          distributor_moq: number | null
          distributor_mrp: number | null
          distributor_pack_h: number | null
          distributor_pack_l: number | null
          distributor_pack_size: number | null
          distributor_pack_w: number | null
          distributor_pack_weight_g: number | null
          distributor_price: number | null
          distributor_reserved_stock: number
          distributor_stock: number
          distributor_weight_g: number | null
          family_id: string
          id: string
          image_seed: string | null
          is_active: boolean
          low_stock_threshold: number
          moq: number
          mrp: number
          pack_h: number | null
          pack_l: number | null
          pack_size: number | null
          pack_w: number | null
          pack_weight_g: number | null
          price: number
          reserved_stock: number
          retailer_dim_h: number | null
          retailer_dim_l: number | null
          retailer_dim_w: number | null
          retailer_discount_pct: number | null
          retailer_moq: number | null
          retailer_mrp: number | null
          retailer_pack_h: number | null
          retailer_pack_l: number | null
          retailer_pack_size: number | null
          retailer_pack_w: number | null
          retailer_pack_weight_g: number | null
          retailer_price: number | null
          retailer_reserved_stock: number
          retailer_stock: number
          retailer_weight_g: number | null
          sku: string
          sort_order: number
          stock: number
          updated_at: string
          weight_g: number | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          attributes?: NonNullable<Json>
          available_customer?: boolean
          available_distributor?: boolean
          available_retailer?: boolean
          barcode?: string | null
          created_at?: string
          dim_h?: number | null
          dim_l?: number | null
          dim_w?: number | null
          discount_pct?: number | null
          distributor_dim_h?: number | null
          distributor_dim_l?: number | null
          distributor_dim_w?: number | null
          distributor_discount_pct?: number | null
          distributor_moq?: number | null
          distributor_mrp?: number | null
          distributor_pack_h?: number | null
          distributor_pack_l?: number | null
          distributor_pack_size?: number | null
          distributor_pack_w?: number | null
          distributor_pack_weight_g?: number | null
          distributor_price?: number | null
          distributor_reserved_stock?: number
          distributor_stock?: number
          distributor_weight_g?: number | null
          family_id: string
          id?: string
          image_seed?: string | null
          is_active?: boolean
          low_stock_threshold?: number
          moq?: number
          mrp: number
          pack_h?: number | null
          pack_l?: number | null
          pack_size?: number | null
          pack_w?: number | null
          pack_weight_g?: number | null
          price: number
          reserved_stock?: number
          retailer_dim_h?: number | null
          retailer_dim_l?: number | null
          retailer_dim_w?: number | null
          retailer_discount_pct?: number | null
          retailer_moq?: number | null
          retailer_mrp?: number | null
          retailer_pack_h?: number | null
          retailer_pack_l?: number | null
          retailer_pack_size?: number | null
          retailer_pack_w?: number | null
          retailer_pack_weight_g?: number | null
          retailer_price?: number | null
          retailer_reserved_stock?: number
          retailer_stock?: number
          retailer_weight_g?: number | null
          sku: string
          sort_order?: number
          stock?: number
          updated_at?: string
          weight_g?: number | null
        }
        Update: {
          archived_at?: string | null
          attributes?: NonNullable<Json>
          available_customer?: boolean
          available_distributor?: boolean
          available_retailer?: boolean
          barcode?: string | null
          created_at?: string
          dim_h?: number | null
          dim_l?: number | null
          dim_w?: number | null
          discount_pct?: number | null
          distributor_dim_h?: number | null
          distributor_dim_l?: number | null
          distributor_dim_w?: number | null
          distributor_discount_pct?: number | null
          distributor_moq?: number | null
          distributor_mrp?: number | null
          distributor_pack_h?: number | null
          distributor_pack_l?: number | null
          distributor_pack_size?: number | null
          distributor_pack_w?: number | null
          distributor_pack_weight_g?: number | null
          distributor_price?: number | null
          distributor_reserved_stock?: number
          distributor_stock?: number
          distributor_weight_g?: number | null
          family_id?: string
          id?: string
          image_seed?: string | null
          is_active?: boolean
          low_stock_threshold?: number
          moq?: number
          mrp?: number
          pack_h?: number | null
          pack_l?: number | null
          pack_size?: number | null
          pack_w?: number | null
          pack_weight_g?: number | null
          price?: number
          reserved_stock?: number
          retailer_dim_h?: number | null
          retailer_dim_l?: number | null
          retailer_dim_w?: number | null
          retailer_discount_pct?: number | null
          retailer_moq?: number | null
          retailer_mrp?: number | null
          retailer_pack_h?: number | null
          retailer_pack_l?: number | null
          retailer_pack_size?: number | null
          retailer_pack_w?: number | null
          retailer_pack_weight_g?: number | null
          retailer_price?: number | null
          retailer_reserved_stock?: number
          retailer_stock?: number
          retailer_weight_g?: number | null
          sku?: string
          sort_order?: number
          stock?: number
          updated_at?: string
          weight_g?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          affiliate_commission_kind: string
          affiliate_commission_value: number | null
          affiliate_enabled: boolean
          affiliate_ends_at: string | null
          affiliate_max_commission: number | null
          affiliate_starts_at: string | null
          archived_at: string | null
          body_type: string | null
          brand: string
          category_id: string | null
          color_temp: string | null
          created_at: string
          description: string | null
          dim_h: number | null
          dim_l: number | null
          dim_w: number | null
          estimated_shipping_days: number | null
          features: NonNullable<Json>
          id: string
          image_seed: string | null
          is_bestseller: boolean
          is_featured: boolean
          is_new: boolean
          is_published: boolean
          is_sale: boolean
          material: string | null
          meta_description: string | null
          meta_image_url: string | null
          meta_title: string | null
          model: string | null
          mrp: number
          name: string
          pack_size: number | null
          price: number
          rating: number
          refund_note: string | null
          refundable: boolean
          review_count: number
          shipping_cost: number
          shipping_cost_per_quantity: boolean
          shipping_type: string
          short_description: string | null
          size: string | null
          sku: string
          slug: string
          specification_pdf_url: string | null
          specifications: NonNullable<Json>
          stock: number
          unit: string
          variations: Json | null
          video_provider: string | null
          video_url: string | null
          visible_customer: boolean
          visible_distributor: boolean
          visible_retailer: boolean
          warranty: string | null
          wattage: string | null
          weight_g: number | null
        }
        ComputedFields: never
        Insert: {
          affiliate_commission_kind?: string
          affiliate_commission_value?: number | null
          affiliate_enabled?: boolean
          affiliate_ends_at?: string | null
          affiliate_max_commission?: number | null
          affiliate_starts_at?: string | null
          archived_at?: string | null
          body_type?: string | null
          brand?: string
          category_id?: string | null
          color_temp?: string | null
          created_at?: string
          description?: string | null
          dim_h?: number | null
          dim_l?: number | null
          dim_w?: number | null
          estimated_shipping_days?: number | null
          features?: NonNullable<Json>
          id?: string
          image_seed?: string | null
          is_bestseller?: boolean
          is_featured?: boolean
          is_new?: boolean
          is_published?: boolean
          is_sale?: boolean
          material?: string | null
          meta_description?: string | null
          meta_image_url?: string | null
          meta_title?: string | null
          model?: string | null
          mrp: number
          name: string
          pack_size?: number | null
          price: number
          rating?: number
          refund_note?: string | null
          refundable?: boolean
          review_count?: number
          shipping_cost?: number
          shipping_cost_per_quantity?: boolean
          shipping_type?: string
          short_description?: string | null
          size?: string | null
          sku: string
          slug: string
          specification_pdf_url?: string | null
          specifications?: NonNullable<Json>
          stock?: number
          unit?: string
          variations?: Json | null
          video_provider?: string | null
          video_url?: string | null
          visible_customer?: boolean
          visible_distributor?: boolean
          visible_retailer?: boolean
          warranty?: string | null
          wattage?: string | null
          weight_g?: number | null
        }
        Update: {
          affiliate_commission_kind?: string
          affiliate_commission_value?: number | null
          affiliate_enabled?: boolean
          affiliate_ends_at?: string | null
          affiliate_max_commission?: number | null
          affiliate_starts_at?: string | null
          archived_at?: string | null
          body_type?: string | null
          brand?: string
          category_id?: string | null
          color_temp?: string | null
          created_at?: string
          description?: string | null
          dim_h?: number | null
          dim_l?: number | null
          dim_w?: number | null
          estimated_shipping_days?: number | null
          features?: NonNullable<Json>
          id?: string
          image_seed?: string | null
          is_bestseller?: boolean
          is_featured?: boolean
          is_new?: boolean
          is_published?: boolean
          is_sale?: boolean
          material?: string | null
          meta_description?: string | null
          meta_image_url?: string | null
          meta_title?: string | null
          model?: string | null
          mrp?: number
          name?: string
          pack_size?: number | null
          price?: number
          rating?: number
          refund_note?: string | null
          refundable?: boolean
          review_count?: number
          shipping_cost?: number
          shipping_cost_per_quantity?: boolean
          shipping_type?: string
          short_description?: string | null
          size?: string | null
          sku?: string
          slug?: string
          specification_pdf_url?: string | null
          specifications?: NonNullable<Json>
          stock?: number
          unit?: string
          variations?: Json | null
          video_provider?: string | null
          video_url?: string | null
          visible_customer?: boolean
          visible_distributor?: boolean
          visible_retailer?: boolean
          warranty?: string | null
          wattage?: string | null
          weight_g?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_type: string | null
          avatar_url: string | null
          business_name: string | null
          created_at: string
          district: string | null
          full_name: string | null
          gstin: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string | null
          avatar_url?: string | null
          business_name?: string | null
          created_at?: string
          district?: string | null
          full_name?: string | null
          gstin?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          account_type?: string | null
          avatar_url?: string | null
          business_name?: string | null
          created_at?: string
          district?: string | null
          full_name?: string | null
          gstin?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      recently_viewed: {
        Row: {
          id: string
          product_slug: string
          user_id: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          product_slug: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          id?: string
          product_slug?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: []
      }
      referral_programs: {
        Row: {
          closes_at: string | null
          commission_kind: string
          commission_value: number
          created_at: string
          description: string
          eligibility: string | null
          id: string
          is_active: boolean
          is_published: boolean
          max_commission: number | null
          min_order_value: number
          name: string
          sort_order: number
          terms: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closes_at?: string | null
          commission_kind?: string
          commission_value?: number
          created_at?: string
          description?: string
          eligibility?: string | null
          id?: string
          is_active?: boolean
          is_published?: boolean
          max_commission?: number | null
          min_order_value?: number
          name: string
          sort_order?: number
          terms?: string | null
          updated_at?: string
        }
        Update: {
          closes_at?: string | null
          commission_kind?: string
          commission_value?: number
          created_at?: string
          description?: string
          eligibility?: string | null
          id?: string
          is_active?: boolean
          is_published?: boolean
          max_commission?: number | null
          min_order_value?: number
          name?: string
          sort_order?: number
          terms?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      return_events: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          request_id: string
          status: Database["public"]["Enums"]["return_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          request_id: string
          status: Database["public"]["Enums"]["return_status"]
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          request_id?: string
          status?: Database["public"]["Enums"]["return_status"]
        }
        Relationships: [
          {
            foreignKeyName: "return_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "return_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      return_request_items: {
        Row: {
          created_at: string
          id: string
          order_item_id: string | null
          price: number
          product_name: string
          quantity: number
          request_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_item_id?: string | null
          price?: number
          product_name: string
          quantity?: number
          request_id: string
        }
        Update: {
          created_at?: string
          id?: string
          order_item_id?: string | null
          price?: number
          product_name?: string
          quantity?: number
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "return_request_items_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "return_request_items_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "return_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      return_requests: {
        Row: {
          admin_note: string | null
          comments: string | null
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["return_kind"]
          order_id: string
          reason: string
          refund_amount: number
          refund_method: string | null
          refund_reference: string | null
          restocked_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["return_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          comments?: string | null
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["return_kind"]
          order_id: string
          reason: string
          refund_amount?: number
          refund_method?: string | null
          refund_reference?: string | null
          restocked_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["return_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          comments?: string | null
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["return_kind"]
          order_id?: string
          reason?: string
          refund_amount?: number
          refund_method?: string | null
          refund_reference?: string | null
          restocked_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["return_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "return_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_events: {
        Row: {
          awb_code: string | null
          courier_name: string | null
          created_at: string
          event_key: string
          event_time: string | null
          id: string
          location: string | null
          order_id: string | null
          payload: Json | null
          provider: string
          shipment_status: string | null
          status_code: string | null
        }
        ComputedFields: never
        Insert: {
          awb_code?: string | null
          courier_name?: string | null
          created_at?: string
          event_key: string
          event_time?: string | null
          id?: string
          location?: string | null
          order_id?: string | null
          payload?: Json | null
          provider?: string
          shipment_status?: string | null
          status_code?: string | null
        }
        Update: {
          awb_code?: string | null
          courier_name?: string | null
          created_at?: string
          event_key?: string
          event_time?: string | null
          id?: string
          location?: string | null
          order_id?: string | null
          payload?: Json | null
          provider?: string
          shipment_status?: string | null
          status_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipment_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      shipping_providers: {
        Row: {
          auth_token_ciphertext: string | null
          auth_token_expires_at: string | null
          config_public: NonNullable<Json>
          connected_at: string | null
          credential_masked: string | null
          credentials_ciphertext: string | null
          enabled: boolean
          last_verified_at: string | null
          provider: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          auth_token_ciphertext?: string | null
          auth_token_expires_at?: string | null
          config_public?: NonNullable<Json>
          connected_at?: string | null
          credential_masked?: string | null
          credentials_ciphertext?: string | null
          enabled?: boolean
          last_verified_at?: string | null
          provider: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          auth_token_ciphertext?: string | null
          auth_token_expires_at?: string | null
          config_public?: NonNullable<Json>
          connected_at?: string | null
          credential_masked?: string | null
          credentials_ciphertext?: string | null
          enabled?: boolean
          last_verified_at?: string | null
          provider?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      shipping_zones: {
        Row: {
          active: boolean
          archived_at: string | null
          cod_allowed: boolean
          created_at: string
          flat_rate: number
          free_above: number | null
          id: string
          max_days: number
          min_days: number
          name: string
          pincode_prefixes: string[]
          sort_order: number
          states: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          archived_at?: string | null
          cod_allowed?: boolean
          created_at?: string
          flat_rate?: number
          free_above?: number | null
          id?: string
          max_days?: number
          min_days?: number
          name: string
          pincode_prefixes?: string[]
          sort_order?: number
          states?: string[]
          updated_at?: string
        }
        Update: {
          active?: boolean
          archived_at?: string | null
          cod_allowed?: boolean
          created_at?: string
          flat_rate?: number
          free_above?: number | null
          id?: string
          max_days?: number
          min_days?: number
          name?: string
          pincode_prefixes?: string[]
          sort_order?: number
          states?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      support_ticket_replies: {
        Row: {
          author_user_id: string | null
          body: string
          created_at: string
          id: string
          is_internal: boolean
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          author_user_id?: string | null
          body: string
          created_at?: string
          id?: string
          is_internal?: boolean
          ticket_id: string
        }
        Update: {
          author_user_id?: string | null
          body?: string
          created_at?: string
          id?: string
          is_internal?: boolean
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_replies_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string | null
          created_at: string
          email: string
          id: string
          message: string
          name: string
          order_id: string | null
          phone: string | null
          priority: string
          status: string
          subject: string
          ticket_number: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          category?: string | null
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          order_id?: string | null
          phone?: string | null
          priority?: string
          status?: string
          subject: string
          ticket_number?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          order_id?: string | null
          phone?: string | null
          priority?: string
          status?: string
          subject?: string
          ticket_number?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_rules: {
        Row: {
          active: boolean
          applies_to: string
          archived_at: string | null
          created_at: string
          gst_percent: number
          hsn_code: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          applies_to?: string
          archived_at?: string | null
          created_at?: string
          gst_percent?: number
          hsn_code?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          applies_to?: string
          archived_at?: string | null
          created_at?: string
          gst_percent?: number
          hsn_code?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_mfa: {
        Row: {
          backup_codes_ciphertext: string | null
          created_at: string
          last_used_at: string | null
          secret_ciphertext: string
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          backup_codes_ciphertext?: string | null
          created_at?: string
          last_used_at?: string | null
          secret_ciphertext: string
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          backup_codes_ciphertext?: string | null
          created_at?: string
          last_used_at?: string | null
          secret_ciphertext?: string
          updated_at?: string
          user_id?: string
          verified_at?: string | null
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
      user_security: {
        Row: {
          blocked: boolean
          blocked_at: string | null
          blocked_reason: string | null
          created_at: string
          email_verified_at: string | null
          failed_login_count: number
          last_login_at: string | null
          last_login_device: string | null
          last_login_ip: string | null
          locked_until: string | null
          phone_verified_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          blocked_at?: string | null
          blocked_reason?: string | null
          created_at?: string
          email_verified_at?: string | null
          failed_login_count?: number
          last_login_at?: string | null
          last_login_device?: string | null
          last_login_ip?: string | null
          locked_until?: string | null
          phone_verified_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          blocked?: boolean
          blocked_at?: string | null
          blocked_reason?: string | null
          created_at?: string
          email_verified_at?: string | null
          failed_login_count?: number
          last_login_at?: string | null
          last_login_device?: string | null
          last_login_ip?: string | null
          locked_until?: string | null
          phone_verified_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          created_at: string
          device: string | null
          id: string
          ip: string | null
          last_seen_at: string
          revoked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device?: string | null
          id?: string
          ip?: string | null
          last_seen_at?: string
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          device?: string | null
          id?: string
          ip?: string | null
          last_seen_at?: string
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      variant_program_commissions: {
        Row: {
          commission_kind: Database["public"]["Enums"]["commission_kind"]
          commission_value: number
          created_at: string
          id: string
          is_active: boolean
          max_commission: number | null
          program_id: string
          scoped_rules: NonNullable<Json>
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          commission_kind?: Database["public"]["Enums"]["commission_kind"]
          commission_value?: number
          created_at?: string
          id?: string
          is_active?: boolean
          max_commission?: number | null
          program_id: string
          scoped_rules?: NonNullable<Json>
          updated_at?: string
          variant_id: string
        }
        Update: {
          commission_kind?: Database["public"]["Enums"]["commission_kind"]
          commission_value?: number
          created_at?: string
          id?: string
          is_active?: boolean
          max_commission?: number | null
          program_id?: string
          scoped_rules?: NonNullable<Json>
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "variant_program_commissions_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "referral_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "variant_program_commissions_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "variant_program_commissions_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "public_product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      wishlist_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      woo_import_records: {
        Row: {
          applied: boolean
          entity: string
          external_id: string
          id: string
          imported_at: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          applied?: boolean
          entity: string
          external_id: string
          id?: string
          imported_at?: string
          payload: NonNullable<Json>
        }
        Update: {
          applied?: boolean
          entity?: string
          external_id?: string
          id?: string
          imported_at?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      payment_gateways_public: {
        Row: {
          config_public: Json | null
          connected_at: string | null
          enabled: boolean | null
          mode: string | null
          provider: string | null
          secret_last4: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          config_public?: Json | null
          connected_at?: string | null
          enabled?: boolean | null
          mode?: string | null
          provider?: string | null
          secret_last4?: string | null
          updated_at?: string | null
        }
        Update: {
          config_public?: Json | null
          connected_at?: string | null
          enabled?: boolean | null
          mode?: string | null
          provider?: string | null
          secret_last4?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      public_product_variants: {
        Row: {
          attributes: Json | null
          available_customer: boolean | null
          available_distributor: boolean | null
          available_retailer: boolean | null
          created_at: string | null
          dim_h: number | null
          dim_l: number | null
          dim_w: number | null
          discount_pct: number | null
          distributor_pack_h: number | null
          distributor_pack_l: number | null
          distributor_pack_w: number | null
          distributor_pack_weight_g: number | null
          family_id: string | null
          id: string | null
          image_seed: string | null
          is_active: boolean | null
          moq: number | null
          mrp: number | null
          pack_h: number | null
          pack_l: number | null
          pack_size: number | null
          pack_w: number | null
          pack_weight_g: number | null
          price: number | null
          retailer_pack_h: number | null
          retailer_pack_l: number | null
          retailer_pack_w: number | null
          retailer_pack_weight_g: number | null
          sku: string | null
          sort_order: number | null
          stock: number | null
          weight_g: number | null
        }
        ComputedFields: never
        Insert: {
          attributes?: Json | null
          available_customer?: boolean | null
          available_distributor?: boolean | null
          available_retailer?: boolean | null
          created_at?: string | null
          dim_h?: number | null
          dim_l?: number | null
          dim_w?: number | null
          discount_pct?: number | null
          distributor_pack_h?: number | null
          distributor_pack_l?: number | null
          distributor_pack_w?: number | null
          distributor_pack_weight_g?: number | null
          family_id?: string | null
          id?: string | null
          image_seed?: string | null
          is_active?: boolean | null
          moq?: number | null
          mrp?: number | null
          pack_h?: number | null
          pack_l?: number | null
          pack_size?: number | null
          pack_w?: number | null
          pack_weight_g?: number | null
          price?: number | null
          retailer_pack_h?: number | null
          retailer_pack_l?: number | null
          retailer_pack_w?: number | null
          retailer_pack_weight_g?: number | null
          sku?: string | null
          sort_order?: number | null
          stock?: number | null
          weight_g?: number | null
        }
        Update: {
          attributes?: Json | null
          available_customer?: boolean | null
          available_distributor?: boolean | null
          available_retailer?: boolean | null
          created_at?: string | null
          dim_h?: number | null
          dim_l?: number | null
          dim_w?: number | null
          discount_pct?: number | null
          distributor_pack_h?: number | null
          distributor_pack_l?: number | null
          distributor_pack_w?: number | null
          distributor_pack_weight_g?: number | null
          family_id?: string | null
          id?: string | null
          image_seed?: string | null
          is_active?: boolean | null
          moq?: number | null
          mrp?: number | null
          pack_h?: number | null
          pack_l?: number | null
          pack_size?: number | null
          pack_w?: number | null
          pack_weight_g?: number | null
          price?: number | null
          retailer_pack_h?: number | null
          retailer_pack_l?: number | null
          retailer_pack_w?: number | null
          retailer_pack_weight_g?: number | null
          sku?: string | null
          sort_order?: number | null
          stock?: number | null
          weight_g?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "product_families"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_adjust_inventory: {
        Args: {
          _actor_user_id: string
          _delta: number
          _reason: string
          _variant_id: string
        }
        Returns: number
      }
      admin_assign_access_role: {
        Args: {
          _actor_user_id: string
          _role_id: string
          _target_user_id: string
        }
        Returns: undefined
      }
      admin_decide_cancellation: {
        Args: {
          _actor_user_id: string
          _decision: string
          _note: string
          _request_id: string
        }
        Returns: Json
      }
      admin_delete_product_family_permanent: {
        Args: { _family_id: string }
        Returns: Json
      }
      admin_duplicate_product_family: {
        Args: { _family_id: string }
        Returns: Json
      }
      admin_import_dynamic_products_safe_v1: {
        Args: {
          _actor_email: string
          _actor_user_id: string
          _category: string
          _file_name: string
          _mode: string
          _rows: Json
        }
        Returns: Json
      }
      admin_import_dynamic_products_v1: {
        Args: { _actor_user_id: string; _rows: Json }
        Returns: Json
      }
      admin_import_dynamic_products_v2: {
        Args: { _actor_user_id: string; _rows: Json }
        Returns: Json
      }
      admin_import_dynamic_products_v3: {
        Args: { _actor_user_id: string; _rows: Json }
        Returns: Json
      }
      admin_import_new_families: {
        Args: { _actor_user_id: string; _rows: Json }
        Returns: string
      }
      admin_report_summary: {
        Args: { _from: string; _to: string }
        Returns: Json
      }
      admin_rollback_import_batch: {
        Args: { _actor_user_id: string; _batch_id: string }
        Returns: number
      }
      admin_save_buyer_variant_matrix_v1: {
        Args: {
          _actor_user_id: string
          _axes: Json
          _buyer_type: string
          _family_id: string
          _variants: Json
        }
        Returns: Json
      }
      admin_save_scoped_commissions: {
        Args: { _buyer_type: string; _customer_role: string; _rows: Json }
        Returns: undefined
      }
      admin_save_variant_matrix: {
        Args: {
          _actor_user_id: string
          _axes: Json
          _family_id: string
          _variants: Json
        }
        Returns: undefined
      }
      admin_save_variant_matrix_v2: {
        Args: {
          _actor_user_id: string
          _axes: Json
          _family_id: string
          _variants: Json
        }
        Returns: undefined
      }
      admin_save_variant_matrix_v3: {
        Args: {
          _actor_user_id: string
          _axes: Json
          _family_id: string
          _variants: Json
        }
        Returns: undefined
      }
      admin_set_family_visibility: {
        Args: {
          _c: boolean
          _d: boolean
          _family_id: string
          _product_id: string
          _r: boolean
        }
        Returns: undefined
      }
      admin_set_primary_product_image: {
        Args: { _image_id: string }
        Returns: undefined
      }
      admin_set_product_family_state: {
        Args: { _action: string; _family_ids: string[] }
        Returns: undefined
      }
      admin_set_related_product_families: {
        Args: { _family_id: string; _related_ids: string[] }
        Returns: undefined
      }
      admin_set_variant_segments: {
        Args: { _family_id: string; _segments: Json }
        Returns: undefined
      }
      admin_transition_order: {
        Args: {
          _actor_user_id?: string
          _note?: string
          _order_id: string
          _to_status: string
        }
        Returns: Json
      }
      admin_update_return_request: {
        Args: {
          _actor_user_id: string
          _note: string
          _refund_amount: number
          _refund_reference: string
          _request_id: string
          _status: Database["public"]["Enums"]["return_status"]
        }
        Returns: undefined
      }
      admin_upsert_product_family: { Args: { _payload: Json }; Returns: Json }
      admin_upsert_product_family_v2: {
        Args: { _payload: Json }
        Returns: Json
      }
      affiliate_balance: {
        Args: { _affiliate_id: string }
        Returns: {
          approved: number
          available: number
          paid: number
          pending: number
          reversed: number
          withdrawn_pending: number
        }[]
      }
      approve_partner: {
        Args: { _app_id: string; _decision: string }
        Returns: undefined
      }
      current_pricing_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_visible_inventory: {
        Args: { _skus: string[] }
        Returns: {
          moq: number
          pack_size: number
          reserved_stock: number
          role: string
          sku: string
          stock: number
        }[]
      }
      get_visible_prices: {
        Args: { _skus: string[] }
        Returns: {
          mrp: number
          price: number
          role: string
          sku: string
        }[]
      }
      has_admin_permission: {
        Args: { _permission_key: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_mfa_enrolled: { Args: { _uid: string }; Returns: boolean }
      is_partner_approved: {
        Args: {
          _type: Database["public"]["Enums"]["partner_type"]
          _uid: string
        }
        Returns: boolean
      }
      my_role_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          intended_role: string
          role: string
          status: string
        }[]
      }
      place_order_atomic: {
        Args: {
          _address: Json
          _coupon_code?: string
          _coupon_id?: string
          _discount?: number
          _items: Json
          _payment_method: string
          _shipping: number
          _user_id: string
        }
        Returns: string
      }
      redeem_coupon: {
        Args: { _amount: number; _coupon_id: string; _order_id: string }
        Returns: undefined
      }
      refresh_product_family: {
        Args: { _family_id: string }
        Returns: undefined
      }
      refresh_product_review_summary: {
        Args: { _family_id: string }
        Returns: undefined
      }
      role_can_view: {
        Args: { _c: boolean; _d: boolean; _r: boolean }
        Returns: boolean
      }
      validate_coupon: {
        Args: { _code: string; _subtotal: number }
        Returns: {
          coupon_id: string
          discount: number
          reason: string
        }[]
      }
      variant_pack_pcs: {
        Args: { _attributes: Json; _pack_size: number }
        Returns: number
      }
    }
    Enums: {
      affiliate_status: "pending" | "approved" | "suspended" | "rejected"
      app_role: "admin" | "customer" | "retailer" | "distributor" | "staff"
      application_status:
        | "pending"
        | "under_review"
        | "approved"
        | "rejected"
        | "disabled"
      commission_kind: "percentage" | "fixed"
      commission_status:
        | "pending"
        | "approved"
        | "paid"
        | "reversed"
        | "cancelled"
      coupon_type: "flat" | "percentage"
      partner_type:
        | "retailer"
        | "distributor"
        | "sales"
        | "reseller"
        | "referral"
        | "affiliate"
        | "corporate"
        | "government"
        | "architect"
        | "contractor"
        | "oem"
        | "builder"
        | "career"
      return_kind: "return" | "replacement" | "cancellation"
      return_status:
        | "requested"
        | "approved"
        | "rejected"
        | "pickup_scheduled"
        | "picked_up"
        | "received"
        | "refund_initiated"
        | "refunded"
        | "completed"
        | "cancelled"
      withdrawal_status:
        | "requested"
        | "approved"
        | "processing"
        | "paid"
        | "rejected"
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
      affiliate_status: ["pending", "approved", "suspended", "rejected"],
      app_role: ["admin", "customer", "retailer", "distributor", "staff"],
      application_status: [
        "pending",
        "under_review",
        "approved",
        "rejected",
        "disabled",
      ],
      commission_kind: ["percentage", "fixed"],
      commission_status: [
        "pending",
        "approved",
        "paid",
        "reversed",
        "cancelled",
      ],
      coupon_type: ["flat", "percentage"],
      partner_type: [
        "retailer",
        "distributor",
        "sales",
        "reseller",
        "referral",
        "affiliate",
        "corporate",
        "government",
        "architect",
        "contractor",
        "oem",
        "builder",
        "career",
      ],
      return_kind: ["return", "replacement", "cancellation"],
      return_status: [
        "requested",
        "approved",
        "rejected",
        "pickup_scheduled",
        "picked_up",
        "received",
        "refund_initiated",
        "refunded",
        "completed",
        "cancelled",
      ],
      withdrawal_status: [
        "requested",
        "approved",
        "processing",
        "paid",
        "rejected",
      ],
    },
  },
} as const
