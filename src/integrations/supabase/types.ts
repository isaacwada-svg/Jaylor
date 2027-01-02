export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17";
  };
  public: {
    Tables: {
      advisor_messages: {
        Row: {
          attachments: Json | null;
          content: string;
          created_at: string;
          id: string;
          role: string;
          thread_id: string;
        };
        ComputedFields: never;
        Insert: {
          attachments?: Json | null;
          content: string;
          created_at?: string;
          id?: string;
          role: string;
          thread_id: string;
        };
        Update: {
          attachments?: Json | null;
          content?: string;
          created_at?: string;
          id?: string;
          role?: string;
          thread_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "advisor_messages_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "advisor_threads";
            referencedColumns: ["id"];
          },
        ];
      };
      advisor_threads: {
        Row: {
          created_at: string;
          id: string;
          store_id: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          store_id: string;
          title?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          store_id?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "advisor_threads_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "advisor_threads_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_config: {
        Row: {
          key: string;
          updated_at: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          updated_at?: string;
          value: NonNullable<Json>;
        };
        Update: {
          key?: string;
          updated_at?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      ai_credit_packs: {
        Row: {
          active: boolean;
          credits: number;
          id: string;
          name: string;
          price_ngn: number;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          credits: number;
          id: string;
          name: string;
          price_ngn: number;
          sort_order?: number;
        };
        Update: {
          active?: boolean;
          credits?: number;
          id?: string;
          name?: string;
          price_ngn?: number;
          sort_order?: number;
        };
        Relationships: [];
      };
      ai_design_payments: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          phone: string;
          reference: string;
          status: string;
          store_id: string;
          used: boolean;
          verified_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          phone: string;
          reference: string;
          status?: string;
          store_id: string;
          used?: boolean;
          verified_at?: string | null;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          phone?: string;
          reference?: string;
          status?: string;
          store_id?: string;
          used?: boolean;
          verified_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_design_payments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_design_payments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_design_phone_verifications: {
        Row: {
          code: string;
          created_at: string;
          expires_at: string;
          id: string;
          phone: string;
          verified_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          expires_at: string;
          id?: string;
          phone: string;
          verified_at?: string | null;
        };
        Update: {
          code?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          phone?: string;
          verified_at?: string | null;
        };
        Relationships: [];
      };
      ai_designs: {
        Row: {
          client_name: string;
          created_at: string;
          description: string;
          id: string;
          image_url: string;
          measurements: NonNullable<Json>;
          payment_id: string | null;
          phone: string;
          selected_at: string | null;
          selfie_url: string | null;
          sew_request_id: string | null;
          share_token: string;
          store_id: string;
          style_reference_urls: string[] | null;
          was_paid: boolean;
        };
        ComputedFields: never;
        Insert: {
          client_name: string;
          created_at?: string;
          description: string;
          id?: string;
          image_url: string;
          measurements?: NonNullable<Json>;
          payment_id?: string | null;
          phone: string;
          selected_at?: string | null;
          selfie_url?: string | null;
          sew_request_id?: string | null;
          share_token?: string;
          store_id: string;
          style_reference_urls?: string[] | null;
          was_paid?: boolean;
        };
        Update: {
          client_name?: string;
          created_at?: string;
          description?: string;
          id?: string;
          image_url?: string;
          measurements?: NonNullable<Json>;
          payment_id?: string | null;
          phone?: string;
          selected_at?: string | null;
          selfie_url?: string | null;
          sew_request_id?: string | null;
          share_token?: string;
          store_id?: string;
          style_reference_urls?: string[] | null;
          was_paid?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "ai_designs_sew_request_id_fkey";
            columns: ["sew_request_id"];
            isOneToOne: false;
            referencedRelation: "sew_requests";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_designs_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_designs_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_feature_costs: {
        Row: {
          credits: number;
          enabled: boolean;
          feature_key: string;
          label: string;
          min_plan: string;
          model_key: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          credits: number;
          enabled?: boolean;
          feature_key: string;
          label: string;
          min_plan?: string;
          model_key?: string;
          updated_at?: string;
        };
        Update: {
          credits?: number;
          enabled?: boolean;
          feature_key?: string;
          label?: string;
          min_plan?: string;
          model_key?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      ai_ledger: {
        Row: {
          created_at: string;
          credits: number;
          error_code: string | null;
          est_cost_ngn: number | null;
          est_cost_usd: number | null;
          feature_key: string;
          id: string;
          input_tokens: number | null;
          model: string | null;
          output_tokens: number | null;
          parts: NonNullable<Json>;
          source: string;
          status: string;
          store_id: string;
          updated_at: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          credits: number;
          error_code?: string | null;
          est_cost_ngn?: number | null;
          est_cost_usd?: number | null;
          feature_key: string;
          id?: string;
          input_tokens?: number | null;
          model?: string | null;
          output_tokens?: number | null;
          parts?: NonNullable<Json>;
          source: string;
          status?: string;
          store_id: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          credits?: number;
          error_code?: string | null;
          est_cost_ngn?: number | null;
          est_cost_usd?: number | null;
          feature_key?: string;
          id?: string;
          input_tokens?: number | null;
          model?: string | null;
          output_tokens?: number | null;
          parts?: NonNullable<Json>;
          source?: string;
          status?: string;
          store_id?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_ledger_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_ledger_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_plan_allowances: {
        Row: {
          lifetime_trial_credits: number;
          monthly_credits: number;
          plan_code: string;
          trial_period_credits: number;
        };
        ComputedFields: never;
        Insert: {
          lifetime_trial_credits?: number;
          monthly_credits?: number;
          plan_code: string;
          trial_period_credits?: number;
        };
        Update: {
          lifetime_trial_credits?: number;
          monthly_credits?: number;
          plan_code?: string;
          trial_period_credits?: number;
        };
        Relationships: [];
      };
      ai_response_cache: {
        Row: {
          created_at: string;
          feature_key: string;
          input_hash: string;
          output: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          feature_key: string;
          input_hash: string;
          output: NonNullable<Json>;
        };
        Update: {
          created_at?: string;
          feature_key?: string;
          input_hash?: string;
          output?: NonNullable<Json>;
        };
        Relationships: [];
      };
      ai_style_previews: {
        Row: {
          created_at: string;
          created_by: string | null;
          description: string | null;
          fabric_path: string | null;
          garment_type: string | null;
          gender: string | null;
          id: string;
          image_path: string;
          occasion: string | null;
          order_id: string | null;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          fabric_path?: string | null;
          garment_type?: string | null;
          gender?: string | null;
          id?: string;
          image_path: string;
          occasion?: string | null;
          order_id?: string | null;
          store_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          fabric_path?: string | null;
          garment_type?: string | null;
          gender?: string | null;
          id?: string;
          image_path?: string;
          occasion?: string | null;
          order_id?: string | null;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_style_previews_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_style_previews_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_style_previews_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_style_previews_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_topup_purchases: {
        Row: {
          amount_ngn: number;
          created_at: string;
          created_by: string | null;
          credits: number;
          id: string;
          pack_id: string;
          paid_at: string | null;
          payment_reference: string;
          status: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount_ngn: number;
          created_at?: string;
          created_by?: string | null;
          credits: number;
          id?: string;
          pack_id: string;
          paid_at?: string | null;
          payment_reference: string;
          status?: string;
          store_id: string;
        };
        Update: {
          amount_ngn?: number;
          created_at?: string;
          created_by?: string | null;
          credits?: number;
          id?: string;
          pack_id?: string;
          paid_at?: string | null;
          payment_reference?: string;
          status?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_topup_purchases_pack_id_fkey";
            columns: ["pack_id"];
            isOneToOne: false;
            referencedRelation: "ai_credit_packs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_topup_purchases_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_topup_purchases_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_wallets: {
        Row: {
          allowance_used: number;
          period_end: string;
          period_start: string;
          plan_allowance: number;
          store_id: string;
          topup_balance: number;
          topup_expires_at: string | null;
          trial_credits_remaining: number;
          trial_period_granted: boolean;
          updated_at: string;
          ai_wallet_json: Json | null;
        };
        ComputedFields: "ai_wallet_json";
        Insert: {
          allowance_used?: number;
          period_end?: string;
          period_start?: string;
          plan_allowance?: number;
          store_id: string;
          topup_balance?: number;
          topup_expires_at?: string | null;
          trial_credits_remaining?: number;
          trial_period_granted?: boolean;
          updated_at?: string;
        };
        Update: {
          allowance_used?: number;
          period_end?: string;
          period_start?: string;
          plan_allowance?: number;
          store_id?: string;
          topup_balance?: number;
          topup_expires_at?: string | null;
          trial_credits_remaining?: number;
          trial_period_granted?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_wallets_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ai_wallets_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      analytics_events: {
        Row: {
          event_name: string;
          id: string;
          occurred_at: string;
          user_id: string | null;
          utm_source: string | null;
          visitor_id: string;
        };
        ComputedFields: never;
        Insert: {
          event_name: string;
          id?: string;
          occurred_at?: string;
          user_id?: string | null;
          utm_source?: string | null;
          visitor_id: string;
        };
        Update: {
          event_name?: string;
          id?: string;
          occurred_at?: string;
          user_id?: string | null;
          utm_source?: string | null;
          visitor_id?: string;
        };
        Relationships: [];
      };
      app_settings: {
        Row: {
          key: string;
          updated_at: string;
          value: string | null;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          updated_at?: string;
          value?: string | null;
        };
        Update: {
          key?: string;
          updated_at?: string;
          value?: string | null;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          entity: string | null;
          entity_id: string | null;
          id: string;
          metadata: NonNullable<Json>;
          store_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          entity?: string | null;
          entity_id?: string | null;
          id?: string;
          metadata?: NonNullable<Json>;
          store_id?: string | null;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          entity?: string | null;
          entity_id?: string | null;
          id?: string;
          metadata?: NonNullable<Json>;
          store_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "audit_logs_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "audit_logs_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      blog_posts: {
        Row: {
          body_markdown: string;
          category: string | null;
          cover_image_url: string | null;
          created_at: string;
          created_by: string | null;
          excerpt: string;
          id: string;
          meta_description: string | null;
          meta_title: string | null;
          published_at: string | null;
          slug: string | null;
          status: string;
          tags: string[];
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          body_markdown?: string;
          category?: string | null;
          cover_image_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          excerpt?: string;
          id?: string;
          meta_description?: string | null;
          meta_title?: string | null;
          published_at?: string | null;
          slug?: string | null;
          status?: string;
          tags?: string[];
          title?: string;
          updated_at?: string;
        };
        Update: {
          body_markdown?: string;
          category?: string | null;
          cover_image_url?: string | null;
          created_at?: string;
          created_by?: string | null;
          excerpt?: string;
          id?: string;
          meta_description?: string | null;
          meta_title?: string | null;
          published_at?: string | null;
          slug?: string | null;
          status?: string;
          tags?: string[];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      calendar_event_defs: {
        Row: {
          default_enabled: boolean;
          easter_offset_days: number | null;
          fixed_day: number | null;
          fixed_month: number | null;
          hijri_day: number | null;
          hijri_month: number | null;
          key: string;
          kind: string;
          label: string;
          lead_weeks_message: string | null;
          nth_weekday_dow: number | null;
          nth_weekday_month: number | null;
          nth_weekday_n: number | null;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          default_enabled?: boolean;
          easter_offset_days?: number | null;
          fixed_day?: number | null;
          fixed_month?: number | null;
          hijri_day?: number | null;
          hijri_month?: number | null;
          key: string;
          kind: string;
          label: string;
          lead_weeks_message?: string | null;
          nth_weekday_dow?: number | null;
          nth_weekday_month?: number | null;
          nth_weekday_n?: number | null;
          sort_order?: number;
        };
        Update: {
          default_enabled?: boolean;
          easter_offset_days?: number | null;
          fixed_day?: number | null;
          fixed_month?: number | null;
          hijri_day?: number | null;
          hijri_month?: number | null;
          key?: string;
          kind?: string;
          label?: string;
          lead_weeks_message?: string | null;
          nth_weekday_dow?: number | null;
          nth_weekday_month?: number | null;
          nth_weekday_n?: number | null;
          sort_order?: number;
        };
        Relationships: [];
      };
      calendar_event_overrides: {
        Row: {
          created_at: string;
          event_date: string;
          event_end_date: string | null;
          id: string;
          key: string;
          store_id: string | null;
          year: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          event_date: string;
          event_end_date?: string | null;
          id?: string;
          key: string;
          store_id?: string | null;
          year: number;
        };
        Update: {
          created_at?: string;
          event_date?: string;
          event_end_date?: string | null;
          id?: string;
          key?: string;
          store_id?: string | null;
          year?: number;
        };
        Relationships: [
          {
            foreignKeyName: "calendar_event_overrides_key_fkey";
            columns: ["key"];
            isOneToOne: false;
            referencedRelation: "calendar_event_defs";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "calendar_event_overrides_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "calendar_event_overrides_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      client_fit_feedback: {
        Row: {
          area: string;
          client_id: string;
          created_at: string;
          id: string;
          order_id: string | null;
          result: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          area: string;
          client_id: string;
          created_at?: string;
          id?: string;
          order_id?: string | null;
          result: string;
          store_id: string;
        };
        Update: {
          area?: string;
          client_id?: string;
          created_at?: string;
          id?: string;
          order_id?: string | null;
          result?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_fit_feedback_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_fit_feedback_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_fit_feedback_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_fit_feedback_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_fit_feedback_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      clients: {
        Row: {
          address: string | null;
          birthday: string | null;
          consent_photos: boolean;
          consent_photos_at: string | null;
          consent_whatsapp: boolean;
          consent_whatsapp_at: string | null;
          created_at: string;
          created_by: string | null;
          festive_opt_out: boolean;
          first_order_date: string | null;
          full_name: string;
          gender: string | null;
          guardian_name: string | null;
          guardian_phone: string | null;
          household_id: string | null;
          id: string;
          notes: string | null;
          phone: string;
          photo_url: string | null;
          preferred_language: string | null;
          store_id: string;
          style_book_revoked: boolean;
          style_book_token: string;
          tags: string[];
          updated_at: string;
          whatsapp_phone: string | null;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          birthday?: string | null;
          consent_photos?: boolean;
          consent_photos_at?: string | null;
          consent_whatsapp?: boolean;
          consent_whatsapp_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          festive_opt_out?: boolean;
          first_order_date?: string | null;
          full_name: string;
          gender?: string | null;
          guardian_name?: string | null;
          guardian_phone?: string | null;
          household_id?: string | null;
          id?: string;
          notes?: string | null;
          phone: string;
          photo_url?: string | null;
          preferred_language?: string | null;
          store_id: string;
          style_book_revoked?: boolean;
          style_book_token?: string;
          tags?: string[];
          updated_at?: string;
          whatsapp_phone?: string | null;
        };
        Update: {
          address?: string | null;
          birthday?: string | null;
          consent_photos?: boolean;
          consent_photos_at?: string | null;
          consent_whatsapp?: boolean;
          consent_whatsapp_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          festive_opt_out?: boolean;
          first_order_date?: string | null;
          full_name?: string;
          gender?: string | null;
          guardian_name?: string | null;
          guardian_phone?: string | null;
          household_id?: string | null;
          id?: string;
          notes?: string | null;
          phone?: string;
          photo_url?: string | null;
          preferred_language?: string | null;
          store_id?: string;
          style_book_revoked?: boolean;
          style_book_token?: string;
          tags?: string[];
          updated_at?: string;
          whatsapp_phone?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "clients_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clients_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      consultation_requests: {
        Row: {
          consent_whatsapp: boolean;
          consultation_id: string | null;
          created_at: string;
          id: string;
          name: string;
          note: string | null;
          phone: string;
          preferred_at: string;
          status: string;
          store_id: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          consent_whatsapp?: boolean;
          consultation_id?: string | null;
          created_at?: string;
          id?: string;
          name: string;
          note?: string | null;
          phone: string;
          preferred_at: string;
          status?: string;
          store_id: string;
          type: string;
        };
        Update: {
          consent_whatsapp?: boolean;
          consultation_id?: string | null;
          created_at?: string;
          id?: string;
          name?: string;
          note?: string | null;
          phone?: string;
          preferred_at?: string;
          status?: string;
          store_id?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consultation_requests_consultation_id_fkey";
            columns: ["consultation_id"];
            isOneToOne: false;
            referencedRelation: "consultations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultation_requests_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultation_requests_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      consultations: {
        Row: {
          client_id: string | null;
          created_at: string;
          ends_at: string;
          id: string;
          meeting_link: string | null;
          notes: string | null;
          order_id: string | null;
          purpose: string;
          source: string;
          staff_id: string | null;
          starts_at: string;
          status: string;
          store_id: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          client_id?: string | null;
          created_at?: string;
          ends_at: string;
          id?: string;
          meeting_link?: string | null;
          notes?: string | null;
          order_id?: string | null;
          purpose?: string;
          source?: string;
          staff_id?: string | null;
          starts_at: string;
          status?: string;
          store_id: string;
          type: string;
        };
        Update: {
          client_id?: string | null;
          created_at?: string;
          ends_at?: string;
          id?: string;
          meeting_link?: string | null;
          notes?: string | null;
          order_id?: string | null;
          purpose?: string;
          source?: string;
          staff_id?: string | null;
          starts_at?: string;
          status?: string;
          store_id?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consultations_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultations_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultations_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultations_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "consultations_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      country_configs: {
        Row: {
          code: string;
          currency: string;
          dial_code: string;
          is_active: boolean;
          languages: NonNullable<Json>;
          name: string;
          payment_providers: NonNullable<Json>;
          tax_label: string | null;
          timezone: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          currency: string;
          dial_code: string;
          is_active?: boolean;
          languages?: NonNullable<Json>;
          name: string;
          payment_providers?: NonNullable<Json>;
          tax_label?: string | null;
          timezone: string;
        };
        Update: {
          code?: string;
          currency?: string;
          dial_code?: string;
          is_active?: boolean;
          languages?: NonNullable<Json>;
          name?: string;
          payment_providers?: NonNullable<Json>;
          tax_label?: string | null;
          timezone?: string;
        };
        Relationships: [];
      };
      dedicated_accounts: {
        Row: {
          account_name: string | null;
          account_number: string | null;
          bank_name: string | null;
          created_at: string;
          failure_reason: string | null;
          id: string;
          paystack_customer_code: string | null;
          paystack_dedicated_account_id: string | null;
          status: string;
          store_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          account_name?: string | null;
          account_number?: string | null;
          bank_name?: string | null;
          created_at?: string;
          failure_reason?: string | null;
          id?: string;
          paystack_customer_code?: string | null;
          paystack_dedicated_account_id?: string | null;
          status?: string;
          store_id: string;
          updated_at?: string;
        };
        Update: {
          account_name?: string | null;
          account_number?: string | null;
          bank_name?: string | null;
          created_at?: string;
          failure_reason?: string | null;
          id?: string;
          paystack_customer_code?: string | null;
          paystack_dedicated_account_id?: string | null;
          status?: string;
          store_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "dedicated_accounts_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "dedicated_accounts_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      directory_reports: {
        Row: {
          created_at: string;
          details: string | null;
          id: string;
          reason: string;
          reporter_contact: string | null;
          status: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          details?: string | null;
          id?: string;
          reason: string;
          reporter_contact?: string | null;
          status?: string;
          store_id: string;
        };
        Update: {
          created_at?: string;
          details?: string | null;
          id?: string;
          reason?: string;
          reporter_contact?: string | null;
          status?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "directory_reports_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "directory_reports_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      event_batches: {
        Row: {
          created_at: string;
          deadline: string | null;
          event_id: string;
          id: string;
          label: string;
          sort_order: number;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deadline?: string | null;
          event_id: string;
          id?: string;
          label: string;
          sort_order?: number;
          store_id: string;
        };
        Update: {
          created_at?: string;
          deadline?: string | null;
          event_id?: string;
          id?: string;
          label?: string;
          sort_order?: number;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_batches_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_batches_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_batches_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      event_measuring_sessions: {
        Row: {
          created_at: string;
          event_id: string;
          id: string;
          session_date: string;
          session_time: string | null;
          store_id: string;
          venue: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          event_id: string;
          id?: string;
          session_date: string;
          session_time?: string | null;
          store_id: string;
          venue?: string | null;
        };
        Update: {
          created_at?: string;
          event_id?: string;
          id?: string;
          session_date?: string;
          session_time?: string | null;
          store_id?: string;
          venue?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "event_measuring_sessions_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_measuring_sessions_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_measuring_sessions_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      event_participants: {
        Row: {
          batch_id: string | null;
          client_id: string | null;
          created_at: string;
          delivered_at: string | null;
          delivered_to: string | null;
          delivery_photo_url: string | null;
          event_id: string;
          fabric_photo_path: string | null;
          full_name: string;
          id: string;
          is_sponsored: boolean;
          measurement_choice: string | null;
          measuring_session_id: string | null;
          order_id: string | null;
          paid_amount: number;
          phone: string;
          production_stage: string | null;
          self_measurements: Json | null;
          self_measurements_submitted_at: string | null;
          self_measurements_unit: string | null;
          size_key: string | null;
          status: string;
          store_id: string;
          style_key: string | null;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          batch_id?: string | null;
          client_id?: string | null;
          created_at?: string;
          delivered_at?: string | null;
          delivered_to?: string | null;
          delivery_photo_url?: string | null;
          event_id: string;
          fabric_photo_path?: string | null;
          full_name: string;
          id?: string;
          is_sponsored?: boolean;
          measurement_choice?: string | null;
          measuring_session_id?: string | null;
          order_id?: string | null;
          paid_amount?: number;
          phone: string;
          production_stage?: string | null;
          self_measurements?: Json | null;
          self_measurements_submitted_at?: string | null;
          self_measurements_unit?: string | null;
          size_key?: string | null;
          status?: string;
          store_id: string;
          style_key?: string | null;
          token?: string;
        };
        Update: {
          batch_id?: string | null;
          client_id?: string | null;
          created_at?: string;
          delivered_at?: string | null;
          delivered_to?: string | null;
          delivery_photo_url?: string | null;
          event_id?: string;
          fabric_photo_path?: string | null;
          full_name?: string;
          id?: string;
          is_sponsored?: boolean;
          measurement_choice?: string | null;
          measuring_session_id?: string | null;
          order_id?: string | null;
          paid_amount?: number;
          phone?: string;
          production_stage?: string | null;
          self_measurements?: Json | null;
          self_measurements_submitted_at?: string | null;
          self_measurements_unit?: string | null;
          size_key?: string | null;
          status?: string;
          store_id?: string;
          style_key?: string | null;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_participants_batch_id_fkey";
            columns: ["batch_id"];
            isOneToOne: false;
            referencedRelation: "event_batches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_participants_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_participants_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_participants_measuring_session_id_fkey";
            columns: ["measuring_session_id"];
            isOneToOne: false;
            referencedRelation: "event_measuring_sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_participants_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_participants_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_participants_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_participants_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      events: {
        Row: {
          collection_mode: string;
          created_at: string;
          created_by: string | null;
          delivery_address: string | null;
          delivery_country: string | null;
          delivery_date: string | null;
          deposit_amount: number | null;
          deposit_percent: number | null;
          event_date: string | null;
          fabric_description: string | null;
          id: string;
          invoice_number: string | null;
          job_type: string;
          measurement_deadline: string | null;
          name: string;
          organiser_name: string | null;
          organiser_phone: string | null;
          payer_mode: string;
          po_number: string | null;
          price_per_person: number | null;
          price_tiers: NonNullable<Json>;
          pricing_mode: string;
          public_token: string;
          quantity: number | null;
          repeat_reminder_date: string | null;
          repeated_from_id: string | null;
          shipping_fee: number | null;
          size_chart: NonNullable<Json>;
          stage: string;
          status: string;
          store_id: string;
          styles: NonNullable<Json>;
          turnaround_mode: string;
          validity_date: string | null;
          vat_enabled: boolean;
          vat_percent: number;
        };
        ComputedFields: never;
        Insert: {
          collection_mode?: string;
          created_at?: string;
          created_by?: string | null;
          delivery_address?: string | null;
          delivery_country?: string | null;
          delivery_date?: string | null;
          deposit_amount?: number | null;
          deposit_percent?: number | null;
          event_date?: string | null;
          fabric_description?: string | null;
          id?: string;
          invoice_number?: string | null;
          job_type?: string;
          measurement_deadline?: string | null;
          name: string;
          organiser_name?: string | null;
          organiser_phone?: string | null;
          payer_mode?: string;
          po_number?: string | null;
          price_per_person?: number | null;
          price_tiers?: NonNullable<Json>;
          pricing_mode?: string;
          public_token?: string;
          quantity?: number | null;
          repeat_reminder_date?: string | null;
          repeated_from_id?: string | null;
          shipping_fee?: number | null;
          size_chart?: NonNullable<Json>;
          stage?: string;
          status?: string;
          store_id: string;
          styles?: NonNullable<Json>;
          turnaround_mode?: string;
          validity_date?: string | null;
          vat_enabled?: boolean;
          vat_percent?: number;
        };
        Update: {
          collection_mode?: string;
          created_at?: string;
          created_by?: string | null;
          delivery_address?: string | null;
          delivery_country?: string | null;
          delivery_date?: string | null;
          deposit_amount?: number | null;
          deposit_percent?: number | null;
          event_date?: string | null;
          fabric_description?: string | null;
          id?: string;
          invoice_number?: string | null;
          job_type?: string;
          measurement_deadline?: string | null;
          name?: string;
          organiser_name?: string | null;
          organiser_phone?: string | null;
          payer_mode?: string;
          po_number?: string | null;
          price_per_person?: number | null;
          price_tiers?: NonNullable<Json>;
          pricing_mode?: string;
          public_token?: string;
          quantity?: number | null;
          repeat_reminder_date?: string | null;
          repeated_from_id?: string | null;
          shipping_fee?: number | null;
          size_chart?: NonNullable<Json>;
          stage?: string;
          status?: string;
          store_id?: string;
          styles?: NonNullable<Json>;
          turnaround_mode?: string;
          validity_date?: string | null;
          vat_enabled?: boolean;
          vat_percent?: number;
        };
        Relationships: [
          {
            foreignKeyName: "events_repeated_from_id_fkey";
            columns: ["repeated_from_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "events_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      expenses: {
        Row: {
          amount: number;
          category: string;
          created_at: string;
          created_by: string | null;
          id: string;
          note: string | null;
          receipt_url: string | null;
          spent_at: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          category: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          note?: string | null;
          receipt_url?: string | null;
          spent_at?: string;
          store_id: string;
        };
        Update: {
          amount?: number;
          category?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          note?: string | null;
          receipt_url?: string | null;
          spent_at?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "expenses_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "expenses_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      feature_usage_counters: {
        Row: {
          feature_key: string;
          period_month: string;
          store_id: string;
          topup_balance: number;
          updated_at: string;
          used: number;
        };
        ComputedFields: never;
        Insert: {
          feature_key: string;
          period_month: string;
          store_id: string;
          topup_balance?: number;
          updated_at?: string;
          used?: number;
        };
        Update: {
          feature_key?: string;
          period_month?: string;
          store_id?: string;
          topup_balance?: number;
          updated_at?: string;
          used?: number;
        };
        Relationships: [
          {
            foreignKeyName: "feature_usage_counters_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "feature_usage_counters_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      festive_campaigns: {
        Row: {
          client_ids: string[];
          created_at: string;
          created_by: string | null;
          id: string;
          language: string;
          message: string;
          occasion_date: string;
          occasion_key: string;
          occasion_label: string;
          sent_client_ids: string[];
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          client_ids?: string[];
          created_at?: string;
          created_by?: string | null;
          id?: string;
          language?: string;
          message: string;
          occasion_date: string;
          occasion_key: string;
          occasion_label: string;
          sent_client_ids?: string[];
          store_id: string;
        };
        Update: {
          client_ids?: string[];
          created_at?: string;
          created_by?: string | null;
          id?: string;
          language?: string;
          message?: string;
          occasion_date?: string;
          occasion_key?: string;
          occasion_label?: string;
          sent_client_ids?: string[];
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "festive_campaigns_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "festive_campaigns_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      fitting_links: {
        Row: {
          consultation_id: string | null;
          created_at: string;
          created_by: string | null;
          expires_at: string;
          id: string;
          order_id: string;
          purpose: string;
          reschedule_count: number;
          store_id: string;
          token: string;
          used_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          consultation_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string;
          id?: string;
          order_id: string;
          purpose?: string;
          reschedule_count?: number;
          store_id: string;
          token?: string;
          used_at?: string | null;
        };
        Update: {
          consultation_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string;
          id?: string;
          order_id?: string;
          purpose?: string;
          reschedule_count?: number;
          store_id?: string;
          token?: string;
          used_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fitting_links_consultation_id_fkey";
            columns: ["consultation_id"];
            isOneToOne: false;
            referencedRelation: "consultations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fitting_links_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fitting_links_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fitting_links_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fitting_links_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      garment_type_aliases: {
        Row: {
          alias_text: string;
          created_at: string;
          garment_type_code: string;
          id: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          alias_text: string;
          created_at?: string;
          garment_type_code: string;
          id?: string;
          store_id: string;
        };
        Update: {
          alias_text?: string;
          created_at?: string;
          garment_type_code?: string;
          id?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "garment_type_aliases_garment_type_code_fkey";
            columns: ["garment_type_code"];
            isOneToOne: false;
            referencedRelation: "garment_types";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "garment_type_aliases_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "garment_type_aliases_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      garment_types: {
        Row: {
          category: string;
          code: string;
          is_active: boolean;
          name: string;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          code: string;
          is_active?: boolean;
          name: string;
          sort_order?: number;
        };
        Update: {
          category?: string;
          code?: string;
          is_active?: boolean;
          name?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      incoming_transfers: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          matched_order_id: string | null;
          paystack_ref: string;
          received_at: string;
          sender_bank: string | null;
          sender_name: string | null;
          status: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          matched_order_id?: string | null;
          paystack_ref: string;
          received_at?: string;
          sender_bank?: string | null;
          sender_name?: string | null;
          status?: string;
          store_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          matched_order_id?: string | null;
          paystack_ref?: string;
          received_at?: string;
          sender_bank?: string | null;
          sender_name?: string | null;
          status?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "incoming_transfers_matched_order_id_fkey";
            columns: ["matched_order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "incoming_transfers_matched_order_id_fkey";
            columns: ["matched_order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "incoming_transfers_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "incoming_transfers_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      inventory_items: {
        Row: {
          category: string;
          cost_per_unit: number | null;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string;
          quantity: number;
          reorder_level: number;
          store_id: string;
          unit: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          cost_per_unit?: number | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          quantity?: number;
          reorder_level?: number;
          store_id: string;
          unit: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          cost_per_unit?: number | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          quantity?: number;
          reorder_level?: number;
          store_id?: string;
          unit?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inventory_items_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_items_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      inventory_movements: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          item_id: string;
          note: string | null;
          order_id: string | null;
          order_material_id: string | null;
          quantity: number;
          store_id: string;
          type: string;
          unit_cost: number | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          item_id: string;
          note?: string | null;
          order_id?: string | null;
          order_material_id?: string | null;
          quantity: number;
          store_id: string;
          type: string;
          unit_cost?: number | null;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          item_id?: string;
          note?: string | null;
          order_id?: string | null;
          order_material_id?: string | null;
          quantity?: number;
          store_id?: string;
          type?: string;
          unit_cost?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "inventory_movements_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "inventory_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_movements_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "inventory_items_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_movements_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_movements_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_movements_order_material_id_fkey";
            columns: ["order_material_id"];
            isOneToOne: false;
            referencedRelation: "order_materials";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_movements_order_material_id_fkey";
            columns: ["order_material_id"];
            isOneToOne: false;
            referencedRelation: "order_materials_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_movements_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_movements_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      job_templates: {
        Row: {
          collection_mode: string;
          created_at: string;
          created_by: string | null;
          description: string;
          guest_welcome_line: string;
          hidden: boolean;
          id: string;
          is_contract: boolean;
          is_default: boolean;
          job_type: string;
          label: string;
          name_placeholder: string;
          payer_mode: string;
          pricing_mode: string;
          sort_order: number;
          store_id: string;
          turnaround_mode: string;
        };
        ComputedFields: never;
        Insert: {
          collection_mode: string;
          created_at?: string;
          created_by?: string | null;
          description?: string;
          guest_welcome_line?: string;
          hidden?: boolean;
          id?: string;
          is_contract?: boolean;
          is_default?: boolean;
          job_type: string;
          label: string;
          name_placeholder?: string;
          payer_mode: string;
          pricing_mode: string;
          sort_order?: number;
          store_id: string;
          turnaround_mode: string;
        };
        Update: {
          collection_mode?: string;
          created_at?: string;
          created_by?: string | null;
          description?: string;
          guest_welcome_line?: string;
          hidden?: boolean;
          id?: string;
          is_contract?: boolean;
          is_default?: boolean;
          job_type?: string;
          label?: string;
          name_placeholder?: string;
          payer_mode?: string;
          pricing_mode?: string;
          sort_order?: number;
          store_id?: string;
          turnaround_mode?: string;
        };
        Relationships: [
          {
            foreignKeyName: "job_templates_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "job_templates_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      leads: {
        Row: {
          attachment_paths: string[];
          created_at: string;
          email: string | null;
          id: string;
          message: string | null;
          name: string;
          phone: string | null;
          source: string;
          store_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          attachment_paths?: string[];
          created_at?: string;
          email?: string | null;
          id?: string;
          message?: string | null;
          name: string;
          phone?: string | null;
          source?: string;
          store_id?: string | null;
        };
        Update: {
          attachment_paths?: string[];
          created_at?: string;
          email?: string | null;
          id?: string;
          message?: string | null;
          name?: string;
          phone?: string | null;
          source?: string;
          store_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "leads_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      measurement_passport_shares: {
        Row: {
          created_at: string;
          created_client_id: string | null;
          extra_fields_snapshot: NonNullable<Json>;
          full_name: string;
          id: string;
          measurements_snapshot: NonNullable<Json>;
          notes_snapshot: string | null;
          passport_id: string;
          phone: string | null;
          responded_at: string | null;
          status: string;
          taken_at_snapshot: string | null;
          target_store_id: string;
          unit_snapshot: string | null;
          whatsapp_phone: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_client_id?: string | null;
          extra_fields_snapshot?: NonNullable<Json>;
          full_name: string;
          id?: string;
          measurements_snapshot?: NonNullable<Json>;
          notes_snapshot?: string | null;
          passport_id: string;
          phone?: string | null;
          responded_at?: string | null;
          status?: string;
          taken_at_snapshot?: string | null;
          target_store_id: string;
          unit_snapshot?: string | null;
          whatsapp_phone?: string | null;
        };
        Update: {
          created_at?: string;
          created_client_id?: string | null;
          extra_fields_snapshot?: NonNullable<Json>;
          full_name?: string;
          id?: string;
          measurements_snapshot?: NonNullable<Json>;
          notes_snapshot?: string | null;
          passport_id?: string;
          phone?: string | null;
          responded_at?: string | null;
          status?: string;
          taken_at_snapshot?: string | null;
          target_store_id?: string;
          unit_snapshot?: string | null;
          whatsapp_phone?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "measurement_passport_shares_created_client_id_fkey";
            columns: ["created_client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "measurement_passport_shares_passport_id_fkey";
            columns: ["passport_id"];
            isOneToOne: false;
            referencedRelation: "measurement_passports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "measurement_passport_shares_target_store_id_fkey";
            columns: ["target_store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "measurement_passport_shares_target_store_id_fkey";
            columns: ["target_store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      measurement_passports: {
        Row: {
          client_id: string;
          created_at: string;
          id: string;
          issuing_store_id: string;
          revoked_at: string | null;
          revoked_by: string | null;
          token: string;
          update_requested_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          client_id: string;
          created_at?: string;
          id?: string;
          issuing_store_id: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
          token: string;
          update_requested_at?: string | null;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          id?: string;
          issuing_store_id?: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
          token?: string;
          update_requested_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "measurement_passports_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: true;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "measurement_passports_issuing_store_id_fkey";
            columns: ["issuing_store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "measurement_passports_issuing_store_id_fkey";
            columns: ["issuing_store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      measurement_sets: {
        Row: {
          client_id: string;
          extra_fields: NonNullable<Json>;
          growth_allowance: NonNullable<Json>;
          id: string;
          notes: string | null;
          source: string;
          store_id: string;
          taken_at: string;
          taken_by: string | null;
          template_id: string | null;
          unit: string;
          values: NonNullable<Json>;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          client_id: string;
          extra_fields?: NonNullable<Json>;
          growth_allowance?: NonNullable<Json>;
          id?: string;
          notes?: string | null;
          source?: string;
          store_id: string;
          taken_at?: string;
          taken_by?: string | null;
          template_id?: string | null;
          unit?: string;
          values?: NonNullable<Json>;
          version?: number;
        };
        Update: {
          client_id?: string;
          extra_fields?: NonNullable<Json>;
          growth_allowance?: NonNullable<Json>;
          id?: string;
          notes?: string | null;
          source?: string;
          store_id?: string;
          taken_at?: string;
          taken_by?: string | null;
          template_id?: string | null;
          unit?: string;
          values?: NonNullable<Json>;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "measurement_sets_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "measurement_sets_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "measurement_sets_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "measurement_sets_template_id_fkey";
            columns: ["template_id"];
            isOneToOne: false;
            referencedRelation: "measurement_templates";
            referencedColumns: ["id"];
          },
        ];
      };
      measurement_templates: {
        Row: {
          age_group: string;
          created_at: string;
          created_by: string | null;
          fields: NonNullable<Json>;
          hidden: boolean;
          id: string;
          is_custom: boolean;
          is_default: boolean;
          name: string;
          sex: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          age_group: string;
          created_at?: string;
          created_by?: string | null;
          fields?: NonNullable<Json>;
          hidden?: boolean;
          id?: string;
          is_custom?: boolean;
          is_default?: boolean;
          name: string;
          sex: string;
          store_id: string;
        };
        Update: {
          age_group?: string;
          created_at?: string;
          created_by?: string | null;
          fields?: NonNullable<Json>;
          hidden?: boolean;
          id?: string;
          is_custom?: boolean;
          is_default?: boolean;
          name?: string;
          sex?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "measurement_templates_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "measurement_templates_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      message_topups: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          paid_at: string | null;
          quantity: number;
          reference: string;
          status: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          paid_at?: string | null;
          quantity?: number;
          reference: string;
          status?: string;
          store_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          paid_at?: string | null;
          quantity?: number;
          reference?: string;
          status?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "message_topups_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "message_topups_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: {
          channel: string;
          client_id: string | null;
          cost_ngn: number;
          cost_usd: number;
          created_at: string;
          delivered_at: string | null;
          id: string;
          message_category: string;
          order_id: string | null;
          sent_by: string | null;
          status: string;
          store_id: string;
          template: string;
        };
        ComputedFields: never;
        Insert: {
          channel?: string;
          client_id?: string | null;
          cost_ngn?: number;
          cost_usd?: number;
          created_at?: string;
          delivered_at?: string | null;
          id?: string;
          message_category?: string;
          order_id?: string | null;
          sent_by?: string | null;
          status?: string;
          store_id: string;
          template: string;
        };
        Update: {
          channel?: string;
          client_id?: string | null;
          cost_ngn?: number;
          cost_usd?: number;
          created_at?: string;
          delivered_at?: string | null;
          id?: string;
          message_category?: string;
          order_id?: string | null;
          sent_by?: string | null;
          status?: string;
          store_id?: string;
          template?: string;
        };
        Relationships: [
          {
            foreignKeyName: "messages_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      moment_settings: {
        Row: {
          enabled: boolean;
          store_id: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          enabled?: boolean;
          store_id: string;
          type: string;
        };
        Update: {
          enabled?: boolean;
          store_id?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "moment_settings_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moment_settings_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      moments: {
        Row: {
          client_id: string;
          created_at: string;
          due_date: string;
          id: string;
          message: string;
          order_id: string | null;
          photo_url: string | null;
          sent_at: string | null;
          status: string;
          store_id: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          client_id: string;
          created_at?: string;
          due_date: string;
          id?: string;
          message: string;
          order_id?: string | null;
          photo_url?: string | null;
          sent_at?: string | null;
          status?: string;
          store_id: string;
          type: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          due_date?: string;
          id?: string;
          message?: string;
          order_id?: string | null;
          photo_url?: string | null;
          sent_at?: string | null;
          status?: string;
          store_id?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "moments_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "moments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          created_at: string;
          id: string;
          link: string | null;
          message: string;
          read_at: string | null;
          store_id: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          link?: string | null;
          message: string;
          read_at?: string | null;
          store_id: string;
          type: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          link?: string | null;
          message?: string;
          read_at?: string | null;
          store_id?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      order_approvals: {
        Row: {
          client_comment: string | null;
          created_at: string;
          id: string;
          order_id: string;
          responded_at: string | null;
          snapshot: NonNullable<Json>;
          status: string;
          store_id: string;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          client_comment?: string | null;
          created_at?: string;
          id?: string;
          order_id: string;
          responded_at?: string | null;
          snapshot: NonNullable<Json>;
          status?: string;
          store_id: string;
          token?: string;
        };
        Update: {
          client_comment?: string | null;
          created_at?: string;
          id?: string;
          order_id?: string;
          responded_at?: string | null;
          snapshot?: NonNullable<Json>;
          status?: string;
          store_id?: string;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_approvals_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_approvals_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_approvals_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_approvals_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      order_attachments: {
        Row: {
          client_id: string | null;
          created_at: string;
          created_by: string | null;
          duration_seconds: number | null;
          file_name: string;
          id: string;
          kind: string;
          language: string | null;
          mime_type: string | null;
          order_id: string | null;
          path: string;
          size_bytes: number;
          store_id: string;
          transcript: string | null;
          transcript_english: string | null;
        };
        ComputedFields: never;
        Insert: {
          client_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          duration_seconds?: number | null;
          file_name: string;
          id?: string;
          kind?: string;
          language?: string | null;
          mime_type?: string | null;
          order_id?: string | null;
          path: string;
          size_bytes?: number;
          store_id: string;
          transcript?: string | null;
          transcript_english?: string | null;
        };
        Update: {
          client_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          duration_seconds?: number | null;
          file_name?: string;
          id?: string;
          kind?: string;
          language?: string | null;
          mime_type?: string | null;
          order_id?: string | null;
          path?: string;
          size_bytes?: number;
          store_id?: string;
          transcript?: string | null;
          transcript_english?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "order_attachments_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_attachments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_attachments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_attachments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_attachments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      order_materials: {
        Row: {
          billed_to_client: boolean;
          colour: string | null;
          cost: number;
          cost_per_yard: number | null;
          created_at: string;
          description: string | null;
          extras_received: string | null;
          id: string;
          inventory_item_id: string | null;
          order_id: string;
          photo_url: string | null;
          photo_urls: string[];
          purchased_at: string;
          received_at: string | null;
          received_by: string | null;
          source: string;
          store_id: string;
          yards: number | null;
        };
        ComputedFields: never;
        Insert: {
          billed_to_client?: boolean;
          colour?: string | null;
          cost?: number;
          cost_per_yard?: number | null;
          created_at?: string;
          description?: string | null;
          extras_received?: string | null;
          id?: string;
          inventory_item_id?: string | null;
          order_id: string;
          photo_url?: string | null;
          photo_urls?: string[];
          purchased_at?: string;
          received_at?: string | null;
          received_by?: string | null;
          source: string;
          store_id: string;
          yards?: number | null;
        };
        Update: {
          billed_to_client?: boolean;
          colour?: string | null;
          cost?: number;
          cost_per_yard?: number | null;
          created_at?: string;
          description?: string | null;
          extras_received?: string | null;
          id?: string;
          inventory_item_id?: string | null;
          order_id?: string;
          photo_url?: string | null;
          photo_urls?: string[];
          purchased_at?: string;
          received_at?: string | null;
          received_by?: string | null;
          source?: string;
          store_id?: string;
          yards?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "order_materials_inventory_item_id_fkey";
            columns: ["inventory_item_id"];
            isOneToOne: false;
            referencedRelation: "inventory_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_materials_inventory_item_id_fkey";
            columns: ["inventory_item_id"];
            isOneToOne: false;
            referencedRelation: "inventory_items_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_materials_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_materials_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_materials_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_materials_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      order_payment_links: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          order_id: string;
          paid_at: string | null;
          platform_fee: number;
          reference: string;
          status: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          order_id: string;
          paid_at?: string | null;
          platform_fee?: number;
          reference: string;
          status?: string;
          store_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          order_id?: string;
          paid_at?: string | null;
          platform_fee?: number;
          reference?: string;
          status?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_payment_links_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_payment_links_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_payment_links_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_payment_links_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      order_status_history: {
        Row: {
          assigned_to: string | null;
          changed_at: string;
          changed_by: string | null;
          from_status: string | null;
          id: string;
          note: string | null;
          order_id: string;
          photo_url: string | null;
          to_status: string;
        };
        ComputedFields: never;
        Insert: {
          assigned_to?: string | null;
          changed_at?: string;
          changed_by?: string | null;
          from_status?: string | null;
          id?: string;
          note?: string | null;
          order_id: string;
          photo_url?: string | null;
          to_status: string;
        };
        Update: {
          assigned_to?: string | null;
          changed_at?: string;
          changed_by?: string | null;
          from_status?: string | null;
          id?: string;
          note?: string | null;
          order_id?: string;
          photo_url?: string | null;
          to_status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_status_history_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          assigned_to: string | null;
          balance_due_date: string | null;
          client_id: string;
          collected_at: string | null;
          created_at: string;
          created_by: string | null;
          currency: string;
          delivery_date: string | null;
          fx_rate_to_ngn: number | null;
          garment_type: string;
          garment_type_code: string | null;
          id: string;
          labour_cost: number | null;
          measurement_set_id: string | null;
          number: string;
          other_cost: number | null;
          price: number;
          priority: string;
          promised_date: string | null;
          quantity: number;
          ready_at: string | null;
          status: string;
          store_id: string;
          style_notes: string | null;
          style_reference_photos: string[] | null;
          tracking_token: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          assigned_to?: string | null;
          balance_due_date?: string | null;
          client_id: string;
          collected_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          currency?: string;
          delivery_date?: string | null;
          fx_rate_to_ngn?: number | null;
          garment_type: string;
          garment_type_code?: string | null;
          id?: string;
          labour_cost?: number | null;
          measurement_set_id?: string | null;
          number: string;
          other_cost?: number | null;
          price?: number;
          priority?: string;
          promised_date?: string | null;
          quantity?: number;
          ready_at?: string | null;
          status?: string;
          store_id: string;
          style_notes?: string | null;
          style_reference_photos?: string[] | null;
          tracking_token?: string;
          updated_at?: string;
        };
        Update: {
          assigned_to?: string | null;
          balance_due_date?: string | null;
          client_id?: string;
          collected_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          currency?: string;
          delivery_date?: string | null;
          fx_rate_to_ngn?: number | null;
          garment_type?: string;
          garment_type_code?: string | null;
          id?: string;
          labour_cost?: number | null;
          measurement_set_id?: string | null;
          number?: string;
          other_cost?: number | null;
          price?: number;
          priority?: string;
          promised_date?: string | null;
          quantity?: number;
          ready_at?: string | null;
          status?: string;
          store_id?: string;
          style_notes?: string | null;
          style_reference_photos?: string[] | null;
          tracking_token?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_garment_type_code_fkey";
            columns: ["garment_type_code"];
            isOneToOne: false;
            referencedRelation: "garment_types";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "orders_measurement_set_id_fkey";
            columns: ["measurement_set_id"];
            isOneToOne: false;
            referencedRelation: "measurement_sets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      passport_access_log: {
        Row: {
          action: string;
          at: string;
          holder_id: string;
          id: string;
          store_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          at?: string;
          holder_id: string;
          id?: string;
          store_id?: string | null;
        };
        Update: {
          action?: string;
          at?: string;
          holder_id?: string;
          id?: string;
          store_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "passport_access_log_holder_id_fkey";
            columns: ["holder_id"];
            isOneToOne: false;
            referencedRelation: "passport_holders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "passport_access_log_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "passport_access_log_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      passport_holders: {
        Row: {
          created_at: string;
          id: string;
          phone_e164: string;
          verified_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          phone_e164: string;
          verified_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          phone_e164?: string;
          verified_at?: string;
        };
        Relationships: [];
      };
      passport_sessions: {
        Row: {
          created_at: string;
          expires_at: string;
          holder_id: string;
          last_seen_at: string;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          expires_at?: string;
          holder_id: string;
          last_seen_at?: string;
          token?: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string;
          holder_id?: string;
          last_seen_at?: string;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "passport_sessions_holder_id_fkey";
            columns: ["holder_id"];
            isOneToOne: false;
            referencedRelation: "passport_holders";
            referencedColumns: ["id"];
          },
        ];
      };
      passport_shares: {
        Row: {
          created_at: string;
          holder_id: string;
          id: string;
          last_accessed_at: string | null;
          revoked_at: string | null;
          token: string;
          used_by_store_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          holder_id: string;
          id?: string;
          last_accessed_at?: string | null;
          revoked_at?: string | null;
          token?: string;
          used_by_store_id?: string | null;
        };
        Update: {
          created_at?: string;
          holder_id?: string;
          id?: string;
          last_accessed_at?: string | null;
          revoked_at?: string | null;
          token?: string;
          used_by_store_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "passport_shares_holder_id_fkey";
            columns: ["holder_id"];
            isOneToOne: false;
            referencedRelation: "passport_holders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "passport_shares_used_by_store_id_fkey";
            columns: ["used_by_store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "passport_shares_used_by_store_id_fkey";
            columns: ["used_by_store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      pay_rates: {
        Row: {
          amount: number;
          garment_type_code: string;
          id: string;
          stage: string;
          store_id: string;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          amount?: number;
          garment_type_code: string;
          id?: string;
          stage: string;
          store_id: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          amount?: number;
          garment_type_code?: string;
          id?: string;
          stage?: string;
          store_id?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "pay_rates_garment_type_code_fkey";
            columns: ["garment_type_code"];
            isOneToOne: false;
            referencedRelation: "garment_types";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "pay_rates_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pay_rates_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      payment_account_changes: {
        Row: {
          changed_at: string;
          changed_by: string | null;
          id: string;
          new_account_name: string | null;
          new_account_number: string | null;
          new_bank_code: string | null;
          new_bank_name: string | null;
          new_provider: string | null;
          new_status: string | null;
          old_account_name: string | null;
          old_account_number: string | null;
          old_bank_code: string | null;
          old_bank_name: string | null;
          old_provider: string | null;
          old_status: string | null;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          changed_at?: string;
          changed_by?: string | null;
          id?: string;
          new_account_name?: string | null;
          new_account_number?: string | null;
          new_bank_code?: string | null;
          new_bank_name?: string | null;
          new_provider?: string | null;
          new_status?: string | null;
          old_account_name?: string | null;
          old_account_number?: string | null;
          old_bank_code?: string | null;
          old_bank_name?: string | null;
          old_provider?: string | null;
          old_status?: string | null;
          store_id: string;
        };
        Update: {
          changed_at?: string;
          changed_by?: string | null;
          id?: string;
          new_account_name?: string | null;
          new_account_number?: string | null;
          new_bank_code?: string | null;
          new_bank_name?: string | null;
          new_provider?: string | null;
          new_status?: string | null;
          old_account_name?: string | null;
          old_account_number?: string | null;
          old_bank_code?: string | null;
          old_bank_name?: string | null;
          old_provider?: string | null;
          old_status?: string | null;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payment_account_changes_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payment_account_changes_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      payment_accounts: {
        Row: {
          account_name: string | null;
          account_number: string | null;
          bank_code: string | null;
          bank_name: string | null;
          created_at: string;
          provider: string;
          status: string;
          store_id: string;
          subaccount_code: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          account_name?: string | null;
          account_number?: string | null;
          bank_code?: string | null;
          bank_name?: string | null;
          created_at?: string;
          provider?: string;
          status?: string;
          store_id: string;
          subaccount_code?: string | null;
          updated_at?: string;
        };
        Update: {
          account_name?: string | null;
          account_number?: string | null;
          bank_code?: string | null;
          bank_name?: string | null;
          created_at?: string;
          provider?: string;
          status?: string;
          store_id?: string;
          subaccount_code?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payment_accounts_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payment_accounts_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          amount: number;
          created_at: string;
          currency: string;
          id: string;
          method: string;
          order_id: string;
          paid_at: string;
          paystack_ref: string | null;
          received_by: string | null;
          reference: string | null;
          store_id: string;
          void_reason: string | null;
          voided: boolean;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          currency: string;
          id?: string;
          method: string;
          order_id: string;
          paid_at?: string;
          paystack_ref?: string | null;
          received_by?: string | null;
          reference?: string | null;
          store_id: string;
          void_reason?: string | null;
          voided?: boolean;
        };
        Update: {
          amount?: number;
          created_at?: string;
          currency?: string;
          id?: string;
          method?: string;
          order_id?: string;
          paid_at?: string;
          paystack_ref?: string | null;
          received_by?: string | null;
          reference?: string | null;
          store_id?: string;
          void_reason?: string | null;
          voided?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      payroll_lines: {
        Row: {
          advances: number;
          carried_forward: number;
          gross: number;
          id: string;
          jobs_count: number;
          member_ref: string;
          net: number;
          run_id: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          advances?: number;
          carried_forward?: number;
          gross?: number;
          id?: string;
          jobs_count?: number;
          member_ref: string;
          net?: number;
          run_id: string;
          store_id: string;
        };
        Update: {
          advances?: number;
          carried_forward?: number;
          gross?: number;
          id?: string;
          jobs_count?: number;
          member_ref?: string;
          net?: number;
          run_id?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payroll_lines_run_id_fkey";
            columns: ["run_id"];
            isOneToOne: false;
            referencedRelation: "payroll_runs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payroll_lines_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payroll_lines_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      payroll_runs: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          paid_at: string | null;
          paid_by: string | null;
          period_end: string;
          period_start: string;
          status: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          paid_at?: string | null;
          paid_by?: string | null;
          period_end: string;
          period_start: string;
          status?: string;
          store_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          paid_at?: string | null;
          paid_by?: string | null;
          period_end?: string;
          period_start?: string;
          status?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payroll_runs_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payroll_runs_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      phone_directory: {
        Row: {
          created_at: string;
          phone: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          phone: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          phone?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      plan_payments: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          paid_at: string | null;
          plan_code: string;
          reference: string;
          status: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          paid_at?: string | null;
          plan_code: string;
          reference: string;
          status?: string;
          store_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          paid_at?: string | null;
          plan_code?: string;
          reference?: string;
          status?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "plan_payments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "plan_payments_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      plans: {
        Row: {
          code: string;
          created_at: string;
          currency: string;
          features: NonNullable<Json>;
          limits: NonNullable<Json>;
          name: string;
          price_monthly: number | null;
          price_quarterly: number | null;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          currency?: string;
          features?: NonNullable<Json>;
          limits?: NonNullable<Json>;
          name: string;
          price_monthly?: number | null;
          price_quarterly?: number | null;
          sort_order?: number;
        };
        Update: {
          code?: string;
          created_at?: string;
          currency?: string;
          features?: NonNullable<Json>;
          limits?: NonNullable<Json>;
          name?: string;
          price_monthly?: number | null;
          price_quarterly?: number | null;
          sort_order?: number;
        };
        Relationships: [];
      };
      platform_admins: {
        Row: {
          created_at: string;
          invited_by: string | null;
          label: string | null;
          role: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          invited_by?: string | null;
          label?: string | null;
          role?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          invited_by?: string | null;
          label?: string | null;
          role?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      platform_error_logs: {
        Row: {
          created_at: string;
          id: string;
          message: string;
          status: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          message: string;
          status: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          message?: string;
          status?: number;
        };
        Relationships: [];
      };
      portal_login_codes: {
        Row: {
          attempts: number;
          code_hash: string;
          consumed_at: string | null;
          created_at: string;
          expires_at: string;
          id: string;
          phone: string;
        };
        ComputedFields: never;
        Insert: {
          attempts?: number;
          code_hash: string;
          consumed_at?: string | null;
          created_at?: string;
          expires_at: string;
          id?: string;
          phone: string;
        };
        Update: {
          attempts?: number;
          code_hash?: string;
          consumed_at?: string | null;
          created_at?: string;
          expires_at?: string;
          id?: string;
          phone?: string;
        };
        Relationships: [];
      };
      portal_sessions: {
        Row: {
          created_at: string;
          expires_at: string;
          last_seen_at: string;
          phone: string;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          expires_at?: string;
          last_seen_at?: string;
          phone: string;
          token?: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string;
          last_seen_at?: string;
          phone?: string;
          token?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          full_name: string | null;
          id: string;
          phone: string | null;
          ui_language: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string | null;
          id: string;
          phone?: string | null;
          ui_language?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string | null;
          id?: string;
          phone?: string | null;
          ui_language?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      prospect_activities: {
        Row: {
          activity_type: string;
          created_at: string;
          created_by: string | null;
          id: string;
          occurred_at: string;
          prospect_id: string;
          summary: string;
        };
        ComputedFields: never;
        Insert: {
          activity_type: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          occurred_at?: string;
          prospect_id: string;
          summary: string;
        };
        Update: {
          activity_type?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          occurred_at?: string;
          prospect_id?: string;
          summary?: string;
        };
        Relationships: [
          {
            foreignKeyName: "prospect_activities_prospect_id_fkey";
            columns: ["prospect_id"];
            isOneToOne: false;
            referencedRelation: "prospects";
            referencedColumns: ["id"];
          },
        ];
      };
      prospect_stage_history: {
        Row: {
          changed_by: string | null;
          created_at: string;
          from_stage: string | null;
          id: string;
          prospect_id: string;
          to_stage: string;
        };
        ComputedFields: never;
        Insert: {
          changed_by?: string | null;
          created_at?: string;
          from_stage?: string | null;
          id?: string;
          prospect_id: string;
          to_stage: string;
        };
        Update: {
          changed_by?: string | null;
          created_at?: string;
          from_stage?: string | null;
          id?: string;
          prospect_id?: string;
          to_stage?: string;
        };
        Relationships: [
          {
            foreignKeyName: "prospect_stage_history_prospect_id_fkey";
            columns: ["prospect_id"];
            isOneToOne: false;
            referencedRelation: "prospects";
            referencedColumns: ["id"];
          },
        ];
      };
      prospect_import_batches: {
        Row: {
          created_at: string;
          created_by: string;
          filename: string | null;
          id: string;
          rolled_back_at: string | null;
          row_count: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by: string;
          filename?: string | null;
          id?: string;
          rolled_back_at?: string | null;
          row_count?: number;
        };
        Update: {
          created_at?: string;
          created_by?: string;
          filename?: string | null;
          id?: string;
          rolled_back_at?: string | null;
          row_count?: number;
        };
        Relationships: [];
      };
      prospect_score_rules: {
        Row: {
          active: boolean;
          created_at: string;
          created_by: string | null;
          field: string;
          id: string;
          label: string | null;
          operator: string;
          points: number;
          updated_at: string;
          value: string | null;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          created_by?: string | null;
          field: string;
          id?: string;
          label?: string | null;
          operator?: string;
          points: number;
          updated_at?: string;
          value?: string | null;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          created_by?: string | null;
          field?: string;
          id?: string;
          label?: string | null;
          operator?: string;
          points?: number;
          updated_at?: string;
          value?: string | null;
        };
        Relationships: [];
      };
      prospects: {
        Row: {
          acquisition_channel: string | null;
          assigned_to: string | null;
          business_name: string;
          business_size: string | null;
          business_type: string | null;
          contact_name: string | null;
          converted_at: string | null;
          created_at: string;
          created_by: string | null;
          current_tools: string | null;
          email: string | null;
          id: string;
          import_batch_id: string | null;
          lead_id: string | null;
          linked_store_id: string | null;
          location: string | null;
          lost_reason: string | null;
          next_follow_up_at: string | null;
          notes: string | null;
          phone: string | null;
          score: number | null;
          stage: string;
          stage_changed_at: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          acquisition_channel?: string | null;
          assigned_to?: string | null;
          business_name: string;
          business_size?: string | null;
          business_type?: string | null;
          contact_name?: string | null;
          converted_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          current_tools?: string | null;
          email?: string | null;
          id?: string;
          import_batch_id?: string | null;
          lead_id?: string | null;
          linked_store_id?: string | null;
          location?: string | null;
          lost_reason?: string | null;
          next_follow_up_at?: string | null;
          notes?: string | null;
          phone?: string | null;
          score?: number | null;
          stage?: string;
          stage_changed_at?: string;
          updated_at?: string;
        };
        Update: {
          acquisition_channel?: string | null;
          assigned_to?: string | null;
          business_name?: string;
          business_size?: string | null;
          business_type?: string | null;
          contact_name?: string | null;
          converted_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          current_tools?: string | null;
          email?: string | null;
          id?: string;
          import_batch_id?: string | null;
          lead_id?: string | null;
          linked_store_id?: string | null;
          location?: string | null;
          lost_reason?: string | null;
          next_follow_up_at?: string | null;
          notes?: string | null;
          phone?: string | null;
          score?: number | null;
          stage?: string;
          stage_changed_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "prospects_import_batch_id_fkey";
            columns: ["import_batch_id"];
            isOneToOne: false;
            referencedRelation: "prospect_import_batches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "prospects_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "prospects_linked_store_id_fkey";
            columns: ["linked_store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "prospects_linked_store_id_fkey";
            columns: ["linked_store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      quotes: {
        Row: {
          client_id: string;
          converted_order_id: string | null;
          created_at: string;
          created_by: string | null;
          currency: string;
          discount_percent: number;
          fx_rate_to_ngn: number | null;
          garment_type: string;
          garment_type_code: string | null;
          id: string;
          notes: string | null;
          quantity: number;
          quote_number: string | null;
          quote_token: string;
          status: string;
          store_id: string;
          unit_price: number;
          updated_at: string;
          valid_until: string;
        };
        ComputedFields: never;
        Insert: {
          client_id: string;
          converted_order_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          currency?: string;
          discount_percent?: number;
          fx_rate_to_ngn?: number | null;
          garment_type: string;
          garment_type_code?: string | null;
          id?: string;
          notes?: string | null;
          quantity?: number;
          quote_number?: string | null;
          quote_token?: string;
          status?: string;
          store_id: string;
          unit_price?: number;
          updated_at?: string;
          valid_until: string;
        };
        Update: {
          client_id?: string;
          converted_order_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          currency?: string;
          discount_percent?: number;
          fx_rate_to_ngn?: number | null;
          garment_type?: string;
          garment_type_code?: string | null;
          id?: string;
          notes?: string | null;
          quantity?: number;
          quote_number?: string | null;
          quote_token?: string;
          status?: string;
          store_id?: string;
          unit_price?: number;
          updated_at?: string;
          valid_until?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quotes_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_converted_order_id_fkey";
            columns: ["converted_order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_converted_order_id_fkey";
            columns: ["converted_order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      rate_limit_hits: {
        Row: {
          bucket: string;
          created_at: string;
          id: number;
          key: string;
        };
        ComputedFields: never;
        Insert: {
          bucket: string;
          created_at?: string;
          id?: never;
          key: string;
        };
        Update: {
          bucket?: string;
          created_at?: string;
          id?: never;
          key?: string;
        };
        Relationships: [];
      };
      referral_rewards: {
        Row: {
          applied_at: string | null;
          created_at: string;
          id: string;
          referred_store_id: string;
          referrer_store_id: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          applied_at?: string | null;
          created_at?: string;
          id?: string;
          referred_store_id: string;
          referrer_store_id: string;
          status?: string;
        };
        Update: {
          applied_at?: string | null;
          created_at?: string;
          id?: string;
          referred_store_id?: string;
          referrer_store_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "referral_rewards_referred_store_id_fkey";
            columns: ["referred_store_id"];
            isOneToOne: true;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "referral_rewards_referred_store_id_fkey";
            columns: ["referred_store_id"];
            isOneToOne: true;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "referral_rewards_referrer_store_id_fkey";
            columns: ["referrer_store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "referral_rewards_referrer_store_id_fkey";
            columns: ["referrer_store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      report_share_views: {
        Row: {
          id: string;
          share_id: string;
          user_agent: string | null;
          viewed_at: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          share_id: string;
          user_agent?: string | null;
          viewed_at?: string;
        };
        Update: {
          id?: string;
          share_id?: string;
          user_agent?: string | null;
          viewed_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "report_share_views_share_id_fkey";
            columns: ["share_id"];
            isOneToOne: false;
            referencedRelation: "report_shares";
            referencedColumns: ["id"];
          },
        ];
      };
      report_shares: {
        Row: {
          created_at: string;
          created_by: string;
          expires_at: string;
          id: string;
          period_month: string;
          revoked_at: string | null;
          snapshot: NonNullable<Json>;
          store_id: string;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by: string;
          expires_at: string;
          id?: string;
          period_month: string;
          revoked_at?: string | null;
          snapshot: NonNullable<Json>;
          store_id: string;
          token?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string;
          expires_at?: string;
          id?: string;
          period_month?: string;
          revoked_at?: string | null;
          snapshot?: NonNullable<Json>;
          store_id?: string;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "report_shares_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_shares_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      rls_drift_checks: {
        Row: {
          checked_at: string;
          id: string;
          ok: boolean;
          report: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          checked_at?: string;
          id?: string;
          ok: boolean;
          report: NonNullable<Json>;
        };
        Update: {
          checked_at?: string;
          id?: string;
          ok?: boolean;
          report?: NonNullable<Json>;
        };
        Relationships: [];
      };
      sew_requests: {
        Row: {
          client_name: string;
          created_at: string;
          fabric_source: string;
          id: string;
          item_id: string | null;
          measurement_choice: string;
          notes: string | null;
          order_id: string | null;
          phone: string;
          status: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          client_name: string;
          created_at?: string;
          fabric_source: string;
          id?: string;
          item_id?: string | null;
          measurement_choice?: string;
          notes?: string | null;
          order_id?: string | null;
          phone: string;
          status?: string;
          store_id: string;
        };
        Update: {
          client_name?: string;
          created_at?: string;
          fabric_source?: string;
          id?: string;
          item_id?: string | null;
          measurement_choice?: string;
          notes?: string | null;
          order_id?: string | null;
          phone?: string;
          status?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sew_requests_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "storefront_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sew_requests_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sew_requests_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sew_requests_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sew_requests_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      staff_advances: {
        Row: {
          amount: number;
          given_at: string;
          given_by: string | null;
          id: string;
          member_ref: string;
          note: string | null;
          payroll_run_id: string | null;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          given_at?: string;
          given_by?: string | null;
          id?: string;
          member_ref: string;
          note?: string | null;
          payroll_run_id?: string | null;
          store_id: string;
        };
        Update: {
          amount?: number;
          given_at?: string;
          given_by?: string | null;
          id?: string;
          member_ref?: string;
          note?: string | null;
          payroll_run_id?: string | null;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "staff_advances_payroll_run_id_fkey";
            columns: ["payroll_run_id"];
            isOneToOne: false;
            referencedRelation: "payroll_runs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "staff_advances_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "staff_advances_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      staff_earnings: {
        Row: {
          amount: number;
          created_at: string;
          earned_at: string;
          garment_type_code: string | null;
          id: string;
          member_ref: string | null;
          order_id: string;
          payroll_run_id: string | null;
          quantity: number;
          rate: number;
          stage: string;
          status: string;
          store_id: string;
          void_reason: string | null;
        };
        ComputedFields: never;
        Insert: {
          amount?: number;
          created_at?: string;
          earned_at?: string;
          garment_type_code?: string | null;
          id?: string;
          member_ref?: string | null;
          order_id: string;
          payroll_run_id?: string | null;
          quantity?: number;
          rate?: number;
          stage: string;
          status?: string;
          store_id: string;
          void_reason?: string | null;
        };
        Update: {
          amount?: number;
          created_at?: string;
          earned_at?: string;
          garment_type_code?: string | null;
          id?: string;
          member_ref?: string | null;
          order_id?: string;
          payroll_run_id?: string | null;
          quantity?: number;
          rate?: number;
          stage?: string;
          status?: string;
          store_id?: string;
          void_reason?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "staff_earnings_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "staff_earnings_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "staff_earnings_payroll_run_id_fkey";
            columns: ["payroll_run_id"];
            isOneToOne: false;
            referencedRelation: "payroll_runs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "staff_earnings_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "staff_earnings_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_calendar_events: {
        Row: {
          enabled: boolean;
          event_key: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          enabled?: boolean;
          event_key: string;
          store_id: string;
        };
        Update: {
          enabled?: boolean;
          event_key?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_calendar_events_event_key_fkey";
            columns: ["event_key"];
            isOneToOne: false;
            referencedRelation: "calendar_event_defs";
            referencedColumns: ["key"];
          },
          {
            foreignKeyName: "store_calendar_events_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_calendar_events_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_closed_dates: {
        Row: {
          closed_date: string;
          created_at: string;
          id: string;
          note: string | null;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          closed_date: string;
          created_at?: string;
          id?: string;
          note?: string | null;
          store_id: string;
        };
        Update: {
          closed_date?: string;
          created_at?: string;
          id?: string;
          note?: string | null;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_closed_dates_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_closed_dates_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_feature_discovery: {
        Row: {
          created_at: string;
          features_used: string[];
          store_id: string;
          tour_completed_at: string | null;
          tour_dismissed_at: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          features_used?: string[];
          store_id: string;
          tour_completed_at?: string | null;
          tour_dismissed_at?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          features_used?: string[];
          store_id?: string;
          tour_completed_at?: string | null;
          tour_dismissed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_feature_discovery_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_feature_discovery_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_invites: {
        Row: {
          accepted_by: string | null;
          created_at: string;
          email: string | null;
          expires_at: string;
          id: string;
          invited_by: string | null;
          phone: string | null;
          role: Database["public"]["Enums"]["store_role"];
          status: string;
          store_id: string;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_by?: string | null;
          created_at?: string;
          email?: string | null;
          expires_at?: string;
          id?: string;
          invited_by?: string | null;
          phone?: string | null;
          role: Database["public"]["Enums"]["store_role"];
          status?: string;
          store_id: string;
          token?: string;
        };
        Update: {
          accepted_by?: string | null;
          created_at?: string;
          email?: string | null;
          expires_at?: string;
          id?: string;
          invited_by?: string | null;
          phone?: string | null;
          role?: Database["public"]["Enums"]["store_role"];
          status?: string;
          store_id?: string;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_invites_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_invites_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_members: {
        Row: {
          can_manage_quotations: boolean;
          created_at: string;
          id: string;
          invited_phone: string | null;
          role: Database["public"]["Enums"]["store_role"];
          status: string;
          store_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          can_manage_quotations?: boolean;
          created_at?: string;
          id?: string;
          invited_phone?: string | null;
          role?: Database["public"]["Enums"]["store_role"];
          status?: string;
          store_id: string;
          user_id: string;
        };
        Update: {
          can_manage_quotations?: boolean;
          created_at?: string;
          id?: string;
          invited_phone?: string | null;
          role?: Database["public"]["Enums"]["store_role"];
          status?: string;
          store_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_members_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_members_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_milestones: {
        Row: {
          achieved_at: string;
          acknowledged: boolean;
          detail: Json | null;
          id: string;
          milestone_key: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          achieved_at?: string;
          acknowledged?: boolean;
          detail?: Json | null;
          id?: string;
          milestone_key: string;
          store_id: string;
        };
        Update: {
          achieved_at?: string;
          acknowledged?: boolean;
          detail?: Json | null;
          id?: string;
          milestone_key?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_milestones_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_milestones_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_monthly_snapshots: {
        Row: {
          created_at: string;
          id: string;
          money_collected: number;
          money_owed: number;
          month: number;
          orders_completed: number;
          store_id: string;
          year: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          money_collected?: number;
          money_owed?: number;
          month: number;
          orders_completed?: number;
          store_id: string;
          year: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          money_collected?: number;
          money_owed?: number;
          month?: number;
          orders_completed?: number;
          store_id?: string;
          year?: number;
        };
        Relationships: [
          {
            foreignKeyName: "store_monthly_snapshots_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_monthly_snapshots_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_nav_pins: {
        Row: {
          created_at: string;
          pinned_keys: string[];
          store_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          pinned_keys?: string[];
          store_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          pinned_keys?: string[];
          store_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_nav_pins_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_nav_pins_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_occasions: {
        Row: {
          created_at: string;
          event_date: string;
          id: string;
          label: string;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          event_date: string;
          id?: string;
          label: string;
          store_id: string;
        };
        Update: {
          created_at?: string;
          event_date?: string;
          id?: string;
          label?: string;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_occasions_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_occasions_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      store_settings: {
        Row: {
          alert_transfer_received: boolean;
          digest_daily: boolean;
          digest_weekly: boolean;
          directory_bio: string | null;
          directory_listed: boolean;
          directory_remote_orders: boolean;
          directory_show_area: boolean;
          directory_specialties: string[];
          email: string | null;
          fitting_closed_weekdays: number[];
          fitting_hours_end: string;
          fitting_hours_start: string;
          fitting_slot_minutes: number;
          late_payer_deposit_percent: number;
          on_time_badge_enabled: boolean;
          phone: string | null;
          public_location: string | null;
          receipt_footer: string | null;
          registered_address: string | null;
          store_id: string;
          updated_at: string;
          vat_enabled: boolean;
          vat_percent: number;
          weekly_capacity_estimate: number | null;
          whatsapp_number: string | null;
        };
        ComputedFields: never;
        Insert: {
          alert_transfer_received?: boolean;
          digest_daily?: boolean;
          digest_weekly?: boolean;
          directory_bio?: string | null;
          directory_listed?: boolean;
          directory_remote_orders?: boolean;
          directory_show_area?: boolean;
          directory_specialties?: string[];
          email?: string | null;
          fitting_closed_weekdays?: number[];
          fitting_hours_end?: string;
          fitting_hours_start?: string;
          fitting_slot_minutes?: number;
          late_payer_deposit_percent?: number;
          on_time_badge_enabled?: boolean;
          phone?: string | null;
          public_location?: string | null;
          receipt_footer?: string | null;
          registered_address?: string | null;
          store_id: string;
          updated_at?: string;
          vat_enabled?: boolean;
          vat_percent?: number;
          weekly_capacity_estimate?: number | null;
          whatsapp_number?: string | null;
        };
        Update: {
          alert_transfer_received?: boolean;
          digest_daily?: boolean;
          digest_weekly?: boolean;
          directory_bio?: string | null;
          directory_listed?: boolean;
          directory_remote_orders?: boolean;
          directory_show_area?: boolean;
          directory_specialties?: string[];
          email?: string | null;
          fitting_closed_weekdays?: number[];
          fitting_hours_end?: string;
          fitting_hours_start?: string;
          fitting_slot_minutes?: number;
          late_payer_deposit_percent?: number;
          on_time_badge_enabled?: boolean;
          phone?: string | null;
          public_location?: string | null;
          receipt_footer?: string | null;
          registered_address?: string | null;
          store_id?: string;
          updated_at?: string;
          vat_enabled?: boolean;
          vat_percent?: number;
          weekly_capacity_estimate?: number | null;
          whatsapp_number?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "store_settings_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_settings_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: true;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      storefront_items: {
        Row: {
          category: string | null;
          created_at: string;
          description: string | null;
          id: string;
          is_ready_made: boolean;
          photos: string[];
          price_max: number | null;
          price_min: number | null;
          published: boolean;
          sizes_stock: NonNullable<Json>;
          sort_order: number;
          store_id: string;
          title: string;
          turnaround_days: number | null;
        };
        ComputedFields: never;
        Insert: {
          category?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_ready_made?: boolean;
          photos?: string[];
          price_max?: number | null;
          price_min?: number | null;
          published?: boolean;
          sizes_stock?: NonNullable<Json>;
          sort_order?: number;
          store_id: string;
          title: string;
          turnaround_days?: number | null;
        };
        Update: {
          category?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_ready_made?: boolean;
          photos?: string[];
          price_max?: number | null;
          price_min?: number | null;
          published?: boolean;
          sizes_stock?: NonNullable<Json>;
          sort_order?: number;
          store_id?: string;
          title?: string;
          turnaround_days?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "storefront_items_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "storefront_items_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      stores: {
        Row: {
          accent_color: string | null;
          address: string | null;
          ai_custom_allowance: number | null;
          ai_staff_allowed: boolean;
          area: string | null;
          bio: string | null;
          city: string | null;
          consent_benchmark_sharing: boolean;
          consent_benchmark_sharing_at: string | null;
          contact_email: string | null;
          country_code: string;
          cover_url: string | null;
          created_at: string;
          currency: string;
          directory_hidden_by_admin: boolean;
          garment_types: string[] | null;
          id: string;
          is_active: boolean;
          language: string;
          legal_line: string | null;
          logo_url: string | null;
          name: string;
          onboarding_completed: boolean;
          opening_hours: string | null;
          owner_id: string;
          plan_code: string;
          plan_paid_until: string | null;
          referral_code: string | null;
          referred_by_passport_share_id: string | null;
          referred_by_store_id: string | null;
          sews_for: string | null;
          slug: string;
          state: string | null;
          timezone: string;
          trial_ends_at: string;
          unit: Database["public"]["Enums"]["measurement_unit"];
          updated_at: string;
          whatsapp_phone: string | null;
        };
        ComputedFields: never;
        Insert: {
          accent_color?: string | null;
          address?: string | null;
          ai_custom_allowance?: number | null;
          ai_staff_allowed?: boolean;
          area?: string | null;
          bio?: string | null;
          city?: string | null;
          consent_benchmark_sharing?: boolean;
          consent_benchmark_sharing_at?: string | null;
          contact_email?: string | null;
          country_code?: string;
          cover_url?: string | null;
          created_at?: string;
          currency?: string;
          directory_hidden_by_admin?: boolean;
          garment_types?: string[] | null;
          id?: string;
          is_active?: boolean;
          language?: string;
          legal_line?: string | null;
          logo_url?: string | null;
          name: string;
          onboarding_completed?: boolean;
          opening_hours?: string | null;
          owner_id: string;
          plan_code?: string;
          plan_paid_until?: string | null;
          referral_code?: string | null;
          referred_by_passport_share_id?: string | null;
          referred_by_store_id?: string | null;
          sews_for?: string | null;
          slug: string;
          state?: string | null;
          timezone?: string;
          trial_ends_at?: string;
          unit?: Database["public"]["Enums"]["measurement_unit"];
          updated_at?: string;
          whatsapp_phone?: string | null;
        };
        Update: {
          accent_color?: string | null;
          address?: string | null;
          ai_custom_allowance?: number | null;
          ai_staff_allowed?: boolean;
          area?: string | null;
          bio?: string | null;
          city?: string | null;
          consent_benchmark_sharing?: boolean;
          consent_benchmark_sharing_at?: string | null;
          contact_email?: string | null;
          country_code?: string;
          cover_url?: string | null;
          created_at?: string;
          currency?: string;
          directory_hidden_by_admin?: boolean;
          garment_types?: string[] | null;
          id?: string;
          is_active?: boolean;
          language?: string;
          legal_line?: string | null;
          logo_url?: string | null;
          name?: string;
          onboarding_completed?: boolean;
          opening_hours?: string | null;
          owner_id?: string;
          plan_code?: string;
          plan_paid_until?: string | null;
          referral_code?: string | null;
          referred_by_passport_share_id?: string | null;
          referred_by_store_id?: string | null;
          sews_for?: string | null;
          slug?: string;
          state?: string | null;
          timezone?: string;
          trial_ends_at?: string;
          unit?: Database["public"]["Enums"]["measurement_unit"];
          updated_at?: string;
          whatsapp_phone?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "stores_country_code_fkey";
            columns: ["country_code"];
            isOneToOne: false;
            referencedRelation: "country_configs";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "stores_plan_code_fkey";
            columns: ["plan_code"];
            isOneToOne: false;
            referencedRelation: "plans";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "stores_referred_by_passport_share_id_fkey";
            columns: ["referred_by_passport_share_id"];
            isOneToOne: false;
            referencedRelation: "passport_shares";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stores_referred_by_store_id_fkey";
            columns: ["referred_by_store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stores_referred_by_store_id_fkey";
            columns: ["referred_by_store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      subscription_history: {
        Row: {
          changed_at: string;
          from_plan: string | null;
          id: string;
          store_id: string;
          to_plan: string;
        };
        ComputedFields: never;
        Insert: {
          changed_at?: string;
          from_plan?: string | null;
          id?: string;
          store_id: string;
          to_plan: string;
        };
        Update: {
          changed_at?: string;
          from_plan?: string | null;
          id?: string;
          store_id?: string;
          to_plan?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscription_history_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "subscription_history_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "subscription_history_to_plan_fkey";
            columns: ["to_plan"];
            isOneToOne: false;
            referencedRelation: "plans";
            referencedColumns: ["code"];
          },
        ];
      };
      support_grants: {
        Row: {
          admin_id: string | null;
          created_at: string;
          expires_at: string;
          granted_by: string;
          id: string;
          revoked_at: string | null;
          store_id: string;
        };
        ComputedFields: never;
        Insert: {
          admin_id?: string | null;
          created_at?: string;
          expires_at: string;
          granted_by: string;
          id?: string;
          revoked_at?: string | null;
          store_id: string;
        };
        Update: {
          admin_id?: string | null;
          created_at?: string;
          expires_at?: string;
          granted_by?: string;
          id?: string;
          revoked_at?: string | null;
          store_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "support_grants_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "support_grants_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      usage_counters: {
        Row: {
          ai_previews: number;
          ai_scans: number;
          messages: number;
          month: string;
          orders: number;
          store_id: string;
          voice_orders: number;
        };
        ComputedFields: never;
        Insert: {
          ai_previews?: number;
          ai_scans?: number;
          messages?: number;
          month: string;
          orders?: number;
          store_id: string;
          voice_orders?: number;
        };
        Update: {
          ai_previews?: number;
          ai_scans?: number;
          messages?: number;
          month?: string;
          orders?: number;
          store_id?: string;
          voice_orders?: number;
        };
        Relationships: [
          {
            foreignKeyName: "usage_counters_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "usage_counters_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      usage_log: {
        Row: {
          cached: boolean;
          created_at: string;
          estimated_cost_ngn: number;
          estimated_cost_usd: number;
          feature_key: string;
          id: string;
          input_hash: string | null;
          input_tokens: number | null;
          model: string | null;
          output_tokens: number | null;
          quantity: number;
          store_id: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          cached?: boolean;
          created_at?: string;
          estimated_cost_ngn?: number;
          estimated_cost_usd?: number;
          feature_key: string;
          id?: string;
          input_hash?: string | null;
          input_tokens?: number | null;
          model?: string | null;
          output_tokens?: number | null;
          quantity?: number;
          store_id: string;
          user_id?: string | null;
        };
        Update: {
          cached?: boolean;
          created_at?: string;
          estimated_cost_ngn?: number;
          estimated_cost_usd?: number;
          feature_key?: string;
          id?: string;
          input_hash?: string | null;
          input_tokens?: number | null;
          model?: string | null;
          output_tokens?: number | null;
          quantity?: number;
          store_id?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "usage_log_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "usage_log_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      voice_transcription_log: {
        Row: {
          created_at: string;
          est_cost_usd: number;
          id: string;
          input_tokens: number | null;
          output_tokens: number | null;
          seconds: number;
          store_id: string;
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          est_cost_usd?: number;
          id?: string;
          input_tokens?: number | null;
          output_tokens?: number | null;
          seconds?: number;
          store_id: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          est_cost_usd?: number;
          id?: string;
          input_tokens?: number | null;
          output_tokens?: number | null;
          seconds?: number;
          store_id?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "voice_transcription_log_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "voice_transcription_log_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      whatsapp_contact_windows: {
        Row: {
          last_inbound_at: string;
          phone: string;
        };
        ComputedFields: never;
        Insert: {
          last_inbound_at?: string;
          phone: string;
        };
        Update: {
          last_inbound_at?: string;
          phone?: string;
        };
        Relationships: [];
      };
      whatsapp_outbound_messages: {
        Row: {
          created_at: string;
          error: string | null;
          id: string;
          purpose: string;
          status: string;
          to_phone: string;
          updated_at: string;
          wa_message_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          error?: string | null;
          id?: string;
          purpose: string;
          status?: string;
          to_phone: string;
          updated_at?: string;
          wa_message_id?: string | null;
        };
        Update: {
          created_at?: string;
          error?: string | null;
          id?: string;
          purpose?: string;
          status?: string;
          to_phone?: string;
          updated_at?: string;
          wa_message_id?: string | null;
        };
        Relationships: [];
      };
      whatsapp_webhook_events: {
        Row: {
          delivery_id: string;
          event: string;
          id: string;
          payload: NonNullable<Json>;
          processed_at: string | null;
          processing_error: string | null;
          received_at: string;
        };
        ComputedFields: never;
        Insert: {
          delivery_id: string;
          event: string;
          id?: string;
          payload: NonNullable<Json>;
          processed_at?: string | null;
          processing_error?: string | null;
          received_at?: string;
        };
        Update: {
          delivery_id?: string;
          event?: string;
          id?: string;
          payload?: NonNullable<Json>;
          processed_at?: string | null;
          processing_error?: string | null;
          received_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      inventory_items_for_tailor: {
        Row: {
          category: string | null;
          created_at: string | null;
          created_by: string | null;
          id: string | null;
          is_active: boolean | null;
          name: string | null;
          quantity: number | null;
          reorder_level: number | null;
          store_id: string | null;
          unit: string | null;
          updated_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          category?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string | null;
          is_active?: boolean | null;
          name?: string | null;
          quantity?: number | null;
          reorder_level?: number | null;
          store_id?: string | null;
          unit?: string | null;
          updated_at?: string | null;
        };
        Update: {
          category?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          id?: string | null;
          is_active?: boolean | null;
          name?: string | null;
          quantity?: number | null;
          reorder_level?: number | null;
          store_id?: string | null;
          unit?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "inventory_items_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_items_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      order_balances: {
        Row: {
          balance: number | null;
          currency: string | null;
          order_id: string | null;
          paid: number | null;
          store_id: string | null;
          total: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      order_materials_for_tailor: {
        Row: {
          colour: string | null;
          created_at: string | null;
          description: string | null;
          extras_received: string | null;
          id: string | null;
          order_id: string | null;
          photo_url: string | null;
          photo_urls: string[] | null;
          purchased_at: string | null;
          received_at: string | null;
          received_by: string | null;
          source: string | null;
          store_id: string | null;
          yards: number | null;
        };
        ComputedFields: never;
        Insert: {
          colour?: string | null;
          created_at?: string | null;
          description?: string | null;
          extras_received?: string | null;
          id?: string | null;
          order_id?: string | null;
          photo_url?: string | null;
          photo_urls?: string[] | null;
          purchased_at?: string | null;
          received_at?: string | null;
          received_by?: string | null;
          source?: string | null;
          store_id?: string | null;
          yards?: number | null;
        };
        Update: {
          colour?: string | null;
          created_at?: string | null;
          description?: string | null;
          extras_received?: string | null;
          id?: string | null;
          order_id?: string | null;
          photo_url?: string | null;
          photo_urls?: string[] | null;
          purchased_at?: string | null;
          received_at?: string | null;
          received_by?: string | null;
          source?: string | null;
          store_id?: string | null;
          yards?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "order_materials_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_materials_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders_for_tailor";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_materials_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_materials_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      orders_for_tailor: {
        Row: {
          assigned_to: string | null;
          client_id: string | null;
          collected_at: string | null;
          created_at: string | null;
          created_by: string | null;
          delivery_date: string | null;
          garment_type: string | null;
          id: string | null;
          measurement_set_id: string | null;
          number: string | null;
          priority: string | null;
          promised_date: string | null;
          quantity: number | null;
          ready_at: string | null;
          status: string | null;
          store_id: string | null;
          style_notes: string | null;
          style_reference_photos: string[] | null;
          tracking_token: string | null;
          updated_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          assigned_to?: string | null;
          client_id?: string | null;
          collected_at?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          delivery_date?: string | null;
          garment_type?: string | null;
          id?: string | null;
          measurement_set_id?: string | null;
          number?: string | null;
          priority?: string | null;
          promised_date?: string | null;
          quantity?: number | null;
          ready_at?: string | null;
          status?: string | null;
          store_id?: string | null;
          style_notes?: string | null;
          style_reference_photos?: string[] | null;
          tracking_token?: string | null;
          updated_at?: string | null;
        };
        Update: {
          assigned_to?: string | null;
          client_id?: string | null;
          collected_at?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          delivery_date?: string | null;
          garment_type?: string | null;
          id?: string | null;
          measurement_set_id?: string | null;
          number?: string | null;
          priority?: string | null;
          promised_date?: string | null;
          quantity?: number | null;
          ready_at?: string | null;
          status?: string | null;
          store_id?: string | null;
          style_notes?: string | null;
          style_reference_photos?: string[] | null;
          tracking_token?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "orders_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_measurement_set_id_fkey";
            columns: ["measurement_set_id"];
            isOneToOne: false;
            referencedRelation: "measurement_sets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores_public";
            referencedColumns: ["id"];
          },
        ];
      };
      stores_public: {
        Row: {
          accent_color: string | null;
          bio: string | null;
          city: string | null;
          cover_url: string | null;
          id: string | null;
          logo_url: string | null;
          name: string | null;
          opening_hours: string | null;
          slug: string | null;
          whatsapp_phone: string | null;
        };
        ComputedFields: never;
        Insert: {
          accent_color?: string | null;
          bio?: string | null;
          city?: string | null;
          cover_url?: string | null;
          id?: string | null;
          logo_url?: string | null;
          name?: string | null;
          opening_hours?: string | null;
          slug?: string | null;
          whatsapp_phone?: string | null;
        };
        Update: {
          accent_color?: string | null;
          bio?: string | null;
          city?: string | null;
          cover_url?: string | null;
          id?: string | null;
          logo_url?: string | null;
          name?: string | null;
          opening_hours?: string | null;
          slug?: string | null;
          whatsapp_phone?: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      _all_order_balances: {
        Args: Record<PropertyKey, never>;
        Returns: {
          balance: number;
          currency: string;
          order_id: string;
          paid: number;
          store_id: string;
          total: number;
        }[];
      };
      _can_manage_order_fitting: {
        Args: { p_assigned_to: string; p_store_id: string };
        Returns: boolean;
      };
      _compute_fitting_slots: {
        Args: { p_days?: number; p_store_id: string };
        Returns: Json;
      };
      _compute_health_report: {
        Args: {
          p_anonymize: boolean;
          p_period_month: string;
          p_store_id: string;
        };
        Returns: Json;
      };
      _directory_is_paid_or_trial: {
        Args: { p_plan_code: string; p_trial_ends_at: string };
        Returns: boolean;
      };
      _is_fitting_slot_available: {
        Args: { p_starts_at: string; p_store_id: string };
        Returns: boolean;
      };
      _passport_phone_variants: {
        Args: { p_phone_e164: string };
        Returns: string[];
      };
      _passport_session_phone: {
        Args: { p_session_token: string };
        Returns: string;
      };
      _require_consultations_feature: {
        Args: { p_store_id: string };
        Returns: undefined;
      };
      _require_inventory_feature: {
        Args: { p_store_id: string };
        Returns: undefined;
      };
      _require_quotations_feature: {
        Args: { p_store_id: string };
        Returns: undefined;
      };
      _store_has_feature: {
        Args: { p_feature: string; p_store_id: string };
        Returns: boolean;
      };
      _store_has_recent_order: {
        Args: { p_store_id: string };
        Returns: boolean;
      };
      _store_on_time_stats: {
        Args: { p_days?: number; p_store_id: string };
        Returns: {
          has_enough_data: boolean;
          orders_counted: number;
          rate: number;
        }[];
      };
      _store_order_balances: {
        Args: { p_store_id: string };
        Returns: {
          balance: number;
          currency: string;
          order_id: string;
          paid: number;
          store_id: string;
          total: number;
        }[];
      };
      _store_weekly_throughput: {
        Args: { p_store_id: string };
        Returns: {
          capacity: number;
          source: string;
          weeks_of_data: number;
        }[];
      };
      accept_invite: { Args: { p_token: string }; Returns: string };
      accept_passport_share: { Args: { p_share_id: string }; Returns: string };
      adjust_stock: {
        Args: { p_item_id: string; p_new_quantity: number; p_reason: string };
        Returns: {
          category: string;
          cost_per_unit: number | null;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string;
          quantity: number;
          reorder_level: number;
          store_id: string;
          unit: string;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "inventory_items";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      admin_add_team_member: {
        Args: { p_email: string; p_label?: string; p_role: string };
        Returns: Json;
      };
      admin_ai_budget_status: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      admin_ai_cost_overview: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      admin_ai_rate_limited_stores: {
        Args: Record<PropertyKey, never>;
        Returns: {
          calls_last_day: number;
          calls_last_hour: number;
          daily_limit: number;
          hourly_limit: number;
          plan_code: string;
          store_id: string;
          store_name: string;
        }[];
      };
      admin_billing_history: {
        Args: { p_limit?: number; p_store_id?: string };
        Returns: Json;
      };
      admin_delete_store: {
        Args: { p_reason?: string; p_store_id: string };
        Returns: undefined;
      };
      admin_delete_user_data: {
        Args: { p_reason?: string; p_user_id: string };
        Returns: undefined;
      };
      admin_extend_trial: {
        Args: { p_days: number; p_store_id: string };
        Returns: undefined;
      };
      admin_get_store_detail: { Args: { p_store_id: string }; Returns: Json };
      admin_growth_analytics: { Args: { p_months?: number }; Returns: Json };
      admin_list_audit_logs: { Args: { p_limit?: number }; Returns: Json };
      admin_list_directory_reports: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      admin_list_stores: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_list_team: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_live_board_stats: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      admin_my_role: { Args: Record<PropertyKey, never>; Returns: string };
      admin_platform_health: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_platform_stats: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_platform_totals: { Args: Record<PropertyKey, never>; Returns: Json };
      admin_recent_errors: { Args: { p_hours?: number }; Returns: Json };
      admin_remove_staff_member: {
        Args: { p_member_id: string };
        Returns: undefined;
      };
      admin_remove_team_member: {
        Args: { p_user_id: string };
        Returns: undefined;
      };
      admin_revenue_series: { Args: { p_days?: number }; Returns: Json };
      admin_search: { Args: { p_query: string }; Returns: Json };
      admin_set_ai_budget: {
        Args: { p_budget_usd: number };
        Returns: undefined;
      };
      admin_set_calendar_override: {
        Args: {
          p_event_date: string;
          p_event_end_date?: string;
          p_key: string;
          p_year: number;
        };
        Returns: undefined;
      };
      admin_set_directory_hidden: {
        Args: { p_hidden: boolean; p_store_id: string };
        Returns: undefined;
      };
      admin_set_directory_report_status: {
        Args: { p_report_id: string; p_status: string };
        Returns: undefined;
      };
      admin_set_store_active: {
        Args: { p_is_active: boolean; p_store_id: string };
        Returns: undefined;
      };
      admin_set_store_ai_allowance: {
        Args: { p_credits: number; p_store_id: string };
        Returns: undefined;
      };
      admin_set_store_plan: {
        Args: { p_plan_code: string; p_store_id: string };
        Returns: undefined;
      };
      admin_store_ai_usage: { Args: { p_since?: string }; Returns: Json };
      admin_store_health: { Args: { p_store_id: string }; Returns: Json };
      admin_store_message_usage: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      admin_top_stores_by_revenue: {
        Args: { p_days?: number; p_limit?: number };
        Returns: Json;
      };
      admin_update_plan: {
        Args: {
          p_code: string;
          p_features: Json;
          p_limits: Json;
          p_name: string;
          p_price_monthly: number;
          p_price_quarterly: number;
        };
        Returns: undefined;
      };
      admin_update_team_role: {
        Args: { p_role: string; p_user_id: string };
        Returns: undefined;
      };
      ai_ensure_wallet: {
        Args: { p_store_id: string };
        Returns: {
          allowance_used: number;
          period_end: string;
          period_start: string;
          plan_allowance: number;
          store_id: string;
          topup_balance: number;
          topup_expires_at: string | null;
          trial_credits_remaining: number;
          trial_period_granted: boolean;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "ai_wallets";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      ai_wallet_json: {
        Args: {
          w: Omit<
            Database["public"]["Tables"]["ai_wallets"]["Row"],
            Database["public"]["Tables"]["ai_wallets"]["ComputedFields"]
          >;
        };
        Returns: Json;
      };
      apply_ai_topup: {
        Args: { p_paid_kobo: number; p_reference: string };
        Returns: Json;
      };
      assign_incoming_transfer: {
        Args: { p_allocations: Json; p_transfer_id: string };
        Returns: undefined;
      };
      book_fitting: {
        Args: {
          p_notes?: string;
          p_order_id: string;
          p_purpose?: string;
          p_starts_at: string;
        };
        Returns: {
          client_id: string | null;
          created_at: string;
          ends_at: string;
          id: string;
          meeting_link: string | null;
          notes: string | null;
          order_id: string | null;
          purpose: string;
          source: string;
          staff_id: string | null;
          starts_at: string;
          status: string;
          store_id: string;
          type: string;
        };
        SetofOptions: {
          from: "*";
          to: "consultations";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      book_fitting_via_link: {
        Args: { p_starts_at: string; p_token: string };
        Returns: Json;
      };
      can_manage_blog_posts: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      can_use_feature: {
        Args: { _feature: string; _store_id: string };
        Returns: boolean;
      };
      cancel_fitting: {
        Args: { p_consultation_id: string };
        Returns: {
          client_id: string | null;
          created_at: string;
          ends_at: string;
          id: string;
          meeting_link: string | null;
          notes: string | null;
          order_id: string | null;
          purpose: string;
          source: string;
          staff_id: string | null;
          starts_at: string;
          status: string;
          store_id: string;
          type: string;
        };
        SetofOptions: {
          from: "*";
          to: "consultations";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      charge_ai_credits: {
        Args: { p_ledger_id: string; p_usage: Json };
        Returns: undefined;
      };
      check_feature_limit: {
        Args: { p_feature: string; p_quantity?: number; p_store_id: string };
        Returns: Json;
      };
      check_rate_limit: {
        Args: {
          p_bucket: string;
          p_key: string;
          p_max_count: number;
          p_window_minutes: number;
        };
        Returns: boolean;
      };
      check_rls_drift: { Args: Record<PropertyKey, never>; Returns: Json };
      check_rls_drift_as_service: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      city_price_benchmark: {
        Args: { p_garment_type_code: string; p_store_id: string };
        Returns: Json;
      };
      client_payment_reliability: {
        Args: { p_client_id: string };
        Returns: Json;
      };
      create_directory_report: {
        Args: {
          p_details?: string;
          p_reason: string;
          p_reporter_contact?: string;
          p_store_id: string;
        };
        Returns: undefined;
      };
      create_fitting_link: {
        Args: { p_order_id: string; p_purpose?: string };
        Returns: {
          consultation_id: string | null;
          created_at: string;
          created_by: string | null;
          expires_at: string;
          id: string;
          order_id: string;
          purpose: string;
          reschedule_count: number;
          store_id: string;
          token: string;
          used_at: string | null;
        };
        SetofOptions: {
          from: "*";
          to: "fitting_links";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      create_inventory_item: {
        Args: {
          p_category: string;
          p_cost_per_unit?: number;
          p_initial_quantity?: number;
          p_name: string;
          p_reorder_level?: number;
          p_store_id: string;
          p_unit: string;
        };
        Returns: {
          category: string;
          cost_per_unit: number | null;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string;
          quantity: number;
          reorder_level: number;
          store_id: string;
          unit: string;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "inventory_items";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      create_moment: {
        Args: {
          p_client_id: string;
          p_due_date: string;
          p_message: string;
          p_order_id?: string;
          p_photo_url?: string;
          p_store_id: string;
          p_type: string;
        };
        Returns: undefined;
      };
      create_notification: {
        Args: {
          p_link?: string;
          p_message: string;
          p_store_id: string;
          p_type: string;
        };
        Returns: undefined;
      };
      create_order_approval_request: {
        Args: { p_order_id: string };
        Returns: {
          client_comment: string | null;
          created_at: string;
          id: string;
          order_id: string;
          responded_at: string | null;
          snapshot: NonNullable<Json>;
          status: string;
          store_id: string;
          token: string;
        };
        SetofOptions: {
          from: "*";
          to: "order_approvals";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      create_passport_share: {
        Args: { p_session_token: string };
        Returns: {
          created_at: string;
          holder_id: string;
          id: string;
          last_accessed_at: string | null;
          revoked_at: string | null;
          token: string;
          used_by_store_id: string | null;
        };
        SetofOptions: {
          from: "*";
          to: "passport_shares";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      create_report_share: {
        Args: {
          p_expires_days?: number;
          p_period_month: string;
          p_store_id: string;
        };
        Returns: {
          created_at: string;
          created_by: string;
          expires_at: string;
          id: string;
          period_month: string;
          revoked_at: string | null;
          snapshot: NonNullable<Json>;
          store_id: string;
          token: string;
        };
        SetofOptions: {
          from: "*";
          to: "report_shares";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      decline_passport_share: {
        Args: { p_share_id: string };
        Returns: undefined;
      };
      easter_date: { Args: { p_year: number }; Returns: string };
      effective_plan_code: { Args: { _store_id: string }; Returns: string };
      feature_usage: {
        Args: { p_feature: string; p_store_id: string };
        Returns: Json;
      };
      festive_campaign_results: {
        Args: { p_campaign_id: string };
        Returns: Json;
      };
      festive_upcoming: {
        Args: { p_days?: number; p_store_id: string };
        Returns: Json;
      };
      fix_staff_earning: {
        Args: { p_earning_id: string; p_member_ref?: string; p_rate?: number };
        Returns: {
          amount: number;
          created_at: string;
          earned_at: string;
          garment_type_code: string | null;
          id: string;
          member_ref: string | null;
          order_id: string;
          payroll_run_id: string | null;
          quantity: number;
          rate: number;
          stage: string;
          status: string;
          store_id: string;
          void_reason: string | null;
        };
        SetofOptions: {
          from: "*";
          to: "staff_earnings";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      generate_anniversary_moments: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      generate_birthday_moments: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      generate_delivery_reminder_notifications: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      generate_festive_moments: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      generate_fitcheck_moments: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      generate_overdue_balance_notifications: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      generate_payroll_run: {
        Args: {
          p_period_end: string;
          p_period_start: string;
          p_store_id: string;
        };
        Returns: {
          created_at: string;
          created_by: string | null;
          id: string;
          paid_at: string | null;
          paid_by: string | null;
          period_end: string;
          period_start: string;
          status: string;
          store_id: string;
        };
        SetofOptions: {
          from: "*";
          to: "payroll_runs";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      generate_plan_limit_notifications: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      generate_winback_moments: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      generate_zero_balance_milestones: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      get_ai_wallet: { Args: { p_store_id: string }; Returns: Json };
      get_business_health_report: {
        Args: { p_period_month: string; p_store_id: string };
        Returns: Json;
      };
      get_daily_digest_data: { Args: { p_store_id: string }; Returns: Json };
      get_design_by_token: {
        Args: { p_token: string };
        Returns: {
          client_name: string;
          created_at: string;
          description: string;
          id: string;
          image_url: string;
          measurements: Json;
          selfie_url: string;
          store_name: string;
        }[];
      };
      get_directory_eligibility: { Args: { p_store_id: string }; Returns: Json };
      get_directory_listings: {
        Args: {
          p_city?: string;
          p_page?: number;
          p_search?: string;
          p_specialty?: string;
          p_state?: string;
        };
        Returns: Json;
      };
      get_directory_locations: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      get_directory_specialties: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      get_event_language_context: { Args: { p_token: string }; Returns: Json };
      get_fitcheck_context: {
        Args: { p_client_id: string; p_order_id: string };
        Returns: Json;
      };
      get_fitting_link_details: { Args: { p_token: string }; Returns: Json };
      get_home_dashboard: { Args: { p_store_id: string }; Returns: Json };
      get_invite_by_token: { Args: { p_token: string }; Returns: Json };
      get_order_approval: { Args: { p_token: string }; Returns: Json };
      get_order_capacity_check: {
        Args: { p_date: string; p_store_id: string };
        Returns: Json;
      };
      get_order_tracking: { Args: { p_token: string }; Returns: Json };
      get_participant_by_token: { Args: { p_token: string }; Returns: Json };
      get_passport_share_preview: {
        Args: { p_share_token: string; p_store_id: string };
        Returns: Json;
      };
      get_passport_view: { Args: { p_session_token: string }; Returns: Json };
      get_payroll_period_warnings: {
        Args: {
          p_period_end: string;
          p_period_start: string;
          p_store_id: string;
        };
        Returns: Json;
      };
      get_public_fx_rate: { Args: Record<PropertyKey, never>; Returns: number };
      get_referral_stats: { Args: { p_store_id: string }; Returns: Json };
      get_report_share: {
        Args: { p_token: string; p_user_agent?: string };
        Returns: Json;
      };
      get_store_capacity_forecast: {
        Args: { p_store_id: string; p_weeks?: number };
        Returns: Json;
      };
      get_store_fitting_availability: {
        Args: { p_days?: number; p_store_id: string };
        Returns: Json;
      };
      get_store_language_by_slug: { Args: { p_slug: string }; Returns: string };
      get_store_on_time_score: { Args: { p_store_id: string }; Returns: Json };
      get_storefront_on_time_badge: {
        Args: { p_store_id: string };
        Returns: Json;
      };
      get_storefront_payout_account: {
        Args: { p_store_id: string };
        Returns: {
          account_name: string;
          account_number: string;
          bank_name: string;
        }[];
      };
      get_style_book: { Args: { p_token: string }; Returns: Json };
      get_weekly_digest_data: { Args: { p_store_id: string }; Returns: Json };
      has_active_support_grant: {
        Args: { p_store_id: string };
        Returns: boolean;
      };
      has_contracts_access: { Args: { p_store_id: string }; Returns: boolean };
      has_health_report_access: {
        Args: { p_store_id: string };
        Returns: boolean;
      };
      has_job_board_access: { Args: { p_store_id: string }; Returns: boolean };
      has_multi_currency_access: {
        Args: { p_store_id: string };
        Returns: boolean;
      };
      has_store_role: {
        Args: {
          _roles: Database["public"]["Enums"]["store_role"][];
          _store_id: string;
        };
        Returns: boolean;
      };
      ignore_incoming_transfer: {
        Args: { p_transfer_id: string };
        Returns: undefined;
      };
      import_passport_share: {
        Args: { p_share_token: string; p_store_id: string };
        Returns: Json;
      };
      increment_advisor_usage: {
        Args: { p_store_id: string };
        Returns: undefined;
      };
      increment_feature_usage: {
        Args: {
          p_estimated_cost_ngn?: number;
          p_estimated_cost_usd?: number;
          p_feature: string;
          p_quantity?: number;
          p_store_id: string;
          p_user_id?: string;
        };
        Returns: undefined;
      };
      increment_usage_counter: {
        Args: { p_column: string; p_store_id: string };
        Returns: undefined;
      };
      is_platform_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_store_member: { Args: { _store_id: string }; Returns: boolean };
      islamic_to_gregorian: {
        Args: { p_day: number; p_month: number; p_year: number };
        Returns: string;
      };
      issue_measurement_passport: {
        Args: { p_client_id: string };
        Returns: string;
      };
      jt_field: {
        Args: {
          p_key: string;
          p_label: string;
          p_max: number;
          p_min: number;
          p_ord: number;
        };
        Returns: Json;
      };
      list_passport_shares: { Args: { p_session_token: string }; Returns: Json };
      list_report_shares: { Args: { p_store_id: string }; Returns: Json };
      log_audit_event: {
        Args: {
          p_action: string;
          p_entity: string;
          p_entity_id: string;
          p_metadata?: Json;
          p_store_id: string;
        };
        Returns: undefined;
      };
      mark_payroll_run_paid: {
        Args: { p_run_id: string };
        Returns: {
          created_at: string;
          created_by: string | null;
          id: string;
          paid_at: string | null;
          paid_by: string | null;
          period_end: string;
          period_start: string;
          status: string;
          store_id: string;
        };
        SetofOptions: {
          from: "*";
          to: "payroll_runs";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      match_incoming_transfer: {
        Args: { p_transfer_id: string };
        Returns: undefined;
      };
      name_similarity: { Args: { a: string; b: string }; Returns: number };
      next_calendar_occurrence: {
        Args: { p_from_date?: string; p_key: string; p_store_id?: string };
        Returns: {
          event_date: string;
          event_end_date: string;
        }[];
      };
      next_islamic_event: {
        Args: {
          p_from_date?: string;
          p_hijri_day: number;
          p_hijri_month: number;
        };
        Returns: string;
      };
      nth_weekday_date: {
        Args: { p_dow: number; p_month: number; p_n: number; p_year: number };
        Returns: string;
      };
      passport_start_session: {
        Args: { p_phone_e164: string };
        Returns: string;
      };
      record_fit_feedback: {
        Args: {
          p_area: string;
          p_client_id: string;
          p_order_id: string;
          p_result: string;
        };
        Returns: undefined;
      };
      record_passport_referral: {
        Args: { p_share_token: string; p_store_id: string };
        Returns: undefined;
      };
      record_staff_advance: {
        Args: {
          p_amount: number;
          p_member_ref: string;
          p_note?: string;
          p_store_id: string;
        };
        Returns: {
          amount: number;
          given_at: string;
          given_by: string | null;
          id: string;
          member_ref: string;
          note: string | null;
          payroll_run_id: string | null;
          store_id: string;
        };
        SetofOptions: {
          from: "*";
          to: "staff_advances";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      record_stock_in: {
        Args: {
          p_item_id: string;
          p_note?: string;
          p_quantity: number;
          p_unit_cost?: number;
        };
        Returns: {
          category: string;
          cost_per_unit: number | null;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string;
          quantity: number;
          reorder_level: number;
          store_id: string;
          unit: string;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "inventory_items";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      refund_ai_credits: {
        Args: { p_ledger_id: string; p_reason: string; p_usage?: Json };
        Returns: undefined;
      };
      relay_platform_alert: {
        Args: { p_kind: string; p_payload: Json };
        Returns: undefined;
      };
      remove_material_photo: {
        Args: { p_material_id: string; p_path: string };
        Returns: undefined;
      };
      reschedule_fitting: {
        Args: { p_consultation_id: string; p_new_starts_at: string };
        Returns: {
          client_id: string | null;
          created_at: string;
          ends_at: string;
          id: string;
          meeting_link: string | null;
          notes: string | null;
          order_id: string | null;
          purpose: string;
          source: string;
          staff_id: string | null;
          starts_at: string;
          status: string;
          store_id: string;
          type: string;
        };
        SetofOptions: {
          from: "*";
          to: "consultations";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      reschedule_fitting_via_link: {
        Args: { p_new_starts_at: string; p_token: string };
        Returns: Json;
      };
      reserve_ai_credits: {
        Args: { p_feature_key: string; p_store_id: string; p_user_id?: string };
        Returns: Json;
      };
      resolve_garment_type_mapping: {
        Args: {
          p_alias_text: string;
          p_garment_type_code: string;
          p_store_id: string;
        };
        Returns: undefined;
      };
      resolve_login_email: { Args: { p_phone: string }; Returns: string };
      resolve_referral_code: { Args: { p_code: string }; Returns: string };
      respond_to_order_approval: {
        Args: { p_comment?: string; p_status: string; p_token: string };
        Returns: undefined;
      };
      revoke_measurement_passport_by_store: {
        Args: { p_client_id: string };
        Returns: undefined;
      };
      revoke_passport_share: {
        Args: { p_session_token: string; p_share_id: string };
        Returns: undefined;
      };
      revoke_report_share: {
        Args: { p_share_id: string; p_store_id: string };
        Returns: undefined;
      };
      set_my_ui_language: { Args: { p_language: string }; Returns: undefined };
      set_order_material_billed_to_client: {
        Args: { p_billed_to_client: boolean; p_material_id: string };
        Returns: {
          billed_to_client: boolean;
          colour: string | null;
          cost: number;
          cost_per_yard: number | null;
          created_at: string;
          description: string | null;
          extras_received: string | null;
          id: string;
          inventory_item_id: string | null;
          order_id: string;
          photo_url: string | null;
          photo_urls: string[];
          purchased_at: string;
          received_at: string | null;
          received_by: string | null;
          source: string;
          store_id: string;
          yards: number | null;
        };
        SetofOptions: {
          from: "*";
          to: "order_materials";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      set_order_status_note: {
        Args: {
          p_note?: string;
          p_order_id: string;
          p_photo_path?: string;
          p_to_status: string;
        };
        Returns: undefined;
      };
      set_participant_fabric_photo: {
        Args: { p_path: string; p_token: string };
        Returns: undefined;
      };
      set_participant_measurement_choice: {
        Args: { p_choice: string; p_token: string };
        Returns: undefined;
      };
      set_participant_measurements: {
        Args: { p_token: string; p_unit: string; p_values: Json };
        Returns: undefined;
      };
      set_participant_style: {
        Args: { p_style_key: string; p_token: string };
        Returns: undefined;
      };
      set_store_ai_staff_allowed: {
        Args: { p_allowed: boolean; p_store_id: string };
        Returns: undefined;
      };
      set_store_calendar_event_enabled: {
        Args: { p_enabled: boolean; p_key: string; p_store_id: string };
        Returns: undefined;
      };
      set_store_calendar_override: {
        Args: {
          p_event_date: string;
          p_event_end_date?: string;
          p_key: string;
          p_store_id: string;
          p_year: number;
        };
        Returns: undefined;
      };
      set_style_book_revoked: {
        Args: { p_client_id: string; p_revoked: boolean };
        Returns: undefined;
      };
      unmapped_garment_type_names: {
        Args: { p_store_id: string };
        Returns: {
          garment_type: string;
          order_count: number;
        }[];
      };
      upcoming_calendar_events: {
        Args: { p_store_id: string; p_weeks_ahead?: number };
        Returns: {
          days_away: number;
          event_date: string;
          event_end_date: string;
          event_key: string;
          label: string;
          last_year_order_count: number;
          last_year_top_garment_types: string;
          lead_weeks_message: string;
        }[];
      };
      update_inventory_item: {
        Args: {
          p_category?: string;
          p_is_active?: boolean;
          p_item_id: string;
          p_name?: string;
          p_reorder_level?: number;
          p_unit?: string;
        };
        Returns: {
          category: string;
          cost_per_unit: number | null;
          created_at: string;
          created_by: string | null;
          id: string;
          is_active: boolean;
          name: string;
          quantity: number;
          reorder_level: number;
          store_id: string;
          unit: string;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "inventory_items";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      upsert_pay_rate: {
        Args: {
          p_amount: number;
          p_garment_type_code: string;
          p_stage: string;
          p_store_id: string;
        };
        Returns: {
          amount: number;
          garment_type_code: string;
          id: string;
          stage: string;
          store_id: string;
          updated_at: string;
          updated_by: string | null;
        };
        SetofOptions: {
          from: "*";
          to: "pay_rates";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      use_stock_on_order: {
        Args: {
          p_item_id: string;
          p_note?: string;
          p_order_id: string;
          p_quantity: number;
        };
        Returns: {
          billed_to_client: boolean;
          colour: string | null;
          cost: number;
          cost_per_yard: number | null;
          created_at: string;
          description: string | null;
          extras_received: string | null;
          id: string;
          inventory_item_id: string | null;
          order_id: string;
          photo_url: string | null;
          photo_urls: string[];
          purchased_at: string;
          received_at: string | null;
          received_by: string | null;
          source: string;
          store_id: string;
          yards: number | null;
        };
        SetofOptions: {
          from: "*";
          to: "order_materials";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      void_staff_earning: {
        Args: { p_earning_id: string; p_reason: string };
        Returns: {
          amount: number;
          created_at: string;
          earned_at: string;
          garment_type_code: string | null;
          id: string;
          member_ref: string | null;
          order_id: string;
          payroll_run_id: string | null;
          quantity: number;
          rate: number;
          stage: string;
          status: string;
          store_id: string;
          void_reason: string | null;
        };
        SetofOptions: {
          from: "*";
          to: "staff_earnings";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
    };
    Enums: {
      measurement_unit: "in" | "cm";
      store_role: "owner" | "manager" | "tailor";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      measurement_unit: ["in", "cm"],
      store_role: ["owner", "manager", "tailor"],
    },
  },
} as const;
