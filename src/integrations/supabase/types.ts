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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_emails: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      ai_teacher_entitlements: {
        Row: {
          source: string
          updated_at: string
          user_id: string
          valid_until: string
        }
        ComputedFields: never
        Insert: {
          source?: string
          updated_at?: string
          user_id: string
          valid_until: string
        }
        Update: {
          source?: string
          updated_at?: string
          user_id?: string
          valid_until?: string
        }
        Relationships: []
      }
      app_version_config: {
        Row: {
          is_active: boolean
          latest_version: string
          min_supported_version: string
          platform: string
          release_notes: string | null
          store_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          is_active?: boolean
          latest_version?: string
          min_supported_version?: string
          platform: string
          release_notes?: string | null
          store_url?: string
          updated_at?: string
        }
        Update: {
          is_active?: boolean
          latest_version?: string
          min_supported_version?: string
          platform?: string
          release_notes?: string | null
          store_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      catalog_version: {
        Row: {
          id: number
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          updated_at?: string
          version?: number
        }
        Update: {
          id?: number
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      challenges: {
        Row: {
          class_id: string
          created_at: string
          draft_publish_at: string | null
          due_date: string | null
          group_id: string | null
          group_title: string | null
          id: string
          is_draft: boolean
          item_id: string
          item_type: string
          publish_at: string
          sort_order: number
          tandem_enabled: boolean
          tandem_mode: string | null
          tandem_rotation_minutes: number | null
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          draft_publish_at?: string | null
          due_date?: string | null
          group_id?: string | null
          group_title?: string | null
          id?: string
          is_draft?: boolean
          item_id: string
          item_type: string
          publish_at?: string
          sort_order?: number
          tandem_enabled?: boolean
          tandem_mode?: string | null
          tandem_rotation_minutes?: number | null
        }
        Update: {
          class_id?: string
          created_at?: string
          draft_publish_at?: string | null
          due_date?: string | null
          group_id?: string | null
          group_title?: string | null
          id?: string
          is_draft?: boolean
          item_id?: string
          item_type?: string
          publish_at?: string
          sort_order?: number
          tandem_enabled?: boolean
          tandem_mode?: string | null
          tandem_rotation_minutes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "challenges_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "teacher_classes"
            referencedColumns: ["id"]
          },
        ]
      }
      chapters: {
        Row: {
          color: string
          created_at: string
          description: string
          grade: number
          icon: string
          id: string
          number: number
          title: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          description: string
          grade?: number
          icon?: string
          id: string
          number: number
          title: string
        }
        Update: {
          color?: string
          created_at?: string
          description?: string
          grade?: number
          icon?: string
          id?: string
          number?: number
          title?: string
        }
        Relationships: []
      }
      class_co_teacher_invites: {
        Row: {
          class_id: string
          code: string
          created_at: string
          created_by: string
          expires_at: string
          id: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          class_id: string
          code: string
          created_at?: string
          created_by: string
          expires_at?: string
          id?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          class_id?: string
          code?: string
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "class_co_teacher_invites_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "teacher_classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_co_teachers: {
        Row: {
          added_by: string | null
          class_id: string
          created_at: string
          id: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          class_id: string
          created_at?: string
          id?: string
          teacher_id: string
        }
        Update: {
          added_by?: string | null
          class_id?: string
          created_at?: string
          id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_co_teachers_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "teacher_classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_members: {
        Row: {
          class_id: string
          id: string
          joined_at: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          id?: string
          joined_at?: string
          student_id: string
        }
        Update: {
          class_id?: string
          id?: string
          joined_at?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_members_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "teacher_classes"
            referencedColumns: ["id"]
          },
        ]
      }
      competencies_general: {
        Row: {
          code: string
          created_at: string
          description: string
          id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string
          id?: string
          sort_order?: number
          title: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      competencies_specific: {
        Row: {
          code: string
          created_at: string
          description: string
          general_id: string
          grade: number
          id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string
          general_id: string
          grade?: number
          id?: string
          sort_order?: number
          title: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          general_id?: string
          grade?: number
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "competencies_specific_general_id_fkey"
            columns: ["general_id"]
            isOneToOne: false
            referencedRelation: "competencies_general"
            referencedColumns: ["id"]
          },
        ]
      }
      completed_lessons: {
        Row: {
          completed_at: string
          id: string
          lesson_id: string
          score: number
          solution_revealed_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: string
          lesson_id: string
          score?: number
          solution_revealed_at?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          lesson_id?: string
          score?: number
          solution_revealed_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      coupon_redemptions: {
        Row: {
          coupon_id: string
          coupon_type: string
          id: string
          premium_until: string
          redeemed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: string
          coupon_type?: string
          id?: string
          premium_until: string
          redeemed_at?: string
          user_id: string
        }
        Update: {
          coupon_id?: string
          coupon_type?: string
          id?: string
          premium_until?: string
          redeemed_at?: string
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
        ]
      }
      coupons: {
        Row: {
          code: string
          coupon_type: string
          created_at: string
          duration_days: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number
          used_count: number
        }
        ComputedFields: never
        Insert: {
          code: string
          coupon_type?: string
          created_at?: string
          duration_days?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number
          used_count?: number
        }
        Update: {
          code?: string
          coupon_type?: string
          created_at?: string
          duration_days?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number
          used_count?: number
        }
        Relationships: []
      }
      device_tokens: {
        Row: {
          apns_environment: string | null
          created_at: string
          id: string
          platform: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          apns_environment?: string | null
          created_at?: string
          id?: string
          platform?: string
          token: string
          user_id: string
        }
        Update: {
          apns_environment?: string | null
          created_at?: string
          id?: string
          platform?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      email_change_otps: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          expires_at: string
          id: string
          new_email: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          expires_at: string
          id?: string
          new_email: string
          user_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          new_email?: string
          user_id?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      eval_chapters: {
        Row: {
          icon: string
          id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          icon?: string
          id: string
          sort_order?: number
          title: string
        }
        Update: {
          icon?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      eval_exercises: {
        Row: {
          blanks: Json | null
          code_template: string | null
          correct_option_id: string | null
          explanation: string | null
          id: string
          is_true: boolean | null
          lesson_id: string
          lines: Json | null
          options: Json | null
          question: string
          solution: string | null
          sort_order: number
          statement: string | null
          test_cases: Json | null
          type: string
        }
        ComputedFields: never
        Insert: {
          blanks?: Json | null
          code_template?: string | null
          correct_option_id?: string | null
          explanation?: string | null
          id: string
          is_true?: boolean | null
          lesson_id: string
          lines?: Json | null
          options?: Json | null
          question: string
          solution?: string | null
          sort_order?: number
          statement?: string | null
          test_cases?: Json | null
          type: string
        }
        Update: {
          blanks?: Json | null
          code_template?: string | null
          correct_option_id?: string | null
          explanation?: string | null
          id?: string
          is_true?: boolean | null
          lesson_id?: string
          lines?: Json | null
          options?: Json | null
          question?: string
          solution?: string | null
          sort_order?: number
          statement?: string | null
          test_cases?: Json | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "eval_exercises_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "eval_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      eval_lessons: {
        Row: {
          chapter_id: string
          id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          id: string
          sort_order?: number
          title: string
        }
        Update: {
          chapter_id?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "eval_lessons_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "eval_chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          blanks: Json | null
          code_template: string | null
          correct_option_id: string | null
          explanation: string | null
          id: string
          is_true: boolean | null
          lesson_id: string
          lines: Json | null
          options: Json | null
          pairs: Json | null
          question: string
          sort_order: number
          statement: string | null
          type: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          blanks?: Json | null
          code_template?: string | null
          correct_option_id?: string | null
          explanation?: string | null
          id: string
          is_true?: boolean | null
          lesson_id: string
          lines?: Json | null
          options?: Json | null
          pairs?: Json | null
          question: string
          sort_order?: number
          statement?: string | null
          type: string
          xp?: number
        }
        Update: {
          blanks?: Json | null
          code_template?: string | null
          correct_option_id?: string | null
          explanation?: string | null
          id?: string
          is_true?: boolean | null
          lesson_id?: string
          lines?: Json | null
          options?: Json | null
          pairs?: Json | null
          question?: string
          sort_order?: number
          statement?: string | null
          type?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "exercises_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      item_competencies: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          item_id: string
          item_type: string
          microcompetency_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          item_id: string
          item_type: string
          microcompetency_id: string
          weight?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          item_id?: string
          item_type?: string
          microcompetency_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "item_competencies_microcompetency_id_fkey"
            columns: ["microcompetency_id"]
            isOneToOne: false
            referencedRelation: "microcompetencies"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          chapter_id: string
          description: string
          id: string
          is_optional: boolean
          is_premium: boolean
          sort_order: number
          title: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          description: string
          id: string
          is_optional?: boolean
          is_premium?: boolean
          sort_order?: number
          title: string
          xp_reward?: number
        }
        Update: {
          chapter_id?: string
          description?: string
          id?: string
          is_optional?: boolean
          is_premium?: boolean
          sort_order?: number
          title?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "lessons_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      manual_exercises: {
        Row: {
          blanks: Json | null
          code_template: string | null
          correct_option_id: string | null
          explanation: string | null
          hint: string | null
          id: string
          is_true: boolean | null
          lesson_id: string
          lines: Json | null
          options: Json | null
          pairs: Json | null
          question: string
          solution: string
          sort_order: number
          statement: string | null
          test_cases: NonNullable<Json>
          type: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          blanks?: Json | null
          code_template?: string | null
          correct_option_id?: string | null
          explanation?: string | null
          hint?: string | null
          id: string
          is_true?: boolean | null
          lesson_id: string
          lines?: Json | null
          options?: Json | null
          pairs?: Json | null
          question: string
          solution?: string
          sort_order?: number
          statement?: string | null
          test_cases?: NonNullable<Json>
          type: string
          xp?: number
        }
        Update: {
          blanks?: Json | null
          code_template?: string | null
          correct_option_id?: string | null
          explanation?: string | null
          hint?: string | null
          id?: string
          is_true?: boolean | null
          lesson_id?: string
          lines?: Json | null
          options?: Json | null
          pairs?: Json | null
          question?: string
          solution?: string
          sort_order?: number
          statement?: string | null
          test_cases?: NonNullable<Json>
          type?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "manual_exercises_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "manual_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      manual_lessons: {
        Row: {
          created_at: string
          description: string
          id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id: string
          sort_order?: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      microcompetencies: {
        Row: {
          category: string
          code: string
          created_at: string
          description: string
          grade: number
          id: string
          sort_order: number
          specific_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          code: string
          created_at?: string
          description?: string
          grade?: number
          id?: string
          sort_order?: number
          specific_id: string
          title: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          description?: string
          grade?: number
          id?: string
          sort_order?: number
          specific_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "microcompetencies_specific_id_fkey"
            columns: ["specific_id"]
            isOneToOne: false
            referencedRelation: "competencies_specific"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          link: string | null
          read: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          link?: string | null
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      play_billing_subscriptions: {
        Row: {
          auto_renewing: boolean
          created_at: string
          expiry_time: string
          id: string
          is_active: boolean
          order_id: string | null
          original_transaction_id: string | null
          plan_id: string | null
          platform: string
          product_id: string
          purchase_token: string
          revenuecat_user_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_renewing?: boolean
          created_at?: string
          expiry_time: string
          id?: string
          is_active?: boolean
          order_id?: string | null
          original_transaction_id?: string | null
          plan_id?: string | null
          platform?: string
          product_id: string
          purchase_token: string
          revenuecat_user_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_renewing?: boolean
          created_at?: string
          expiry_time?: string
          id?: string
          is_active?: boolean
          order_id?: string | null
          original_transaction_id?: string | null
          plan_id?: string | null
          platform?: string
          product_id?: string
          purchase_token?: string
          revenuecat_user_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      predefined_test_items: {
        Row: {
          custom_data: Json | null
          id: string
          points: number
          sort_order: number
          source_id: string | null
          source_type: string
          test_id: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          custom_data?: Json | null
          id?: string
          points?: number
          sort_order?: number
          source_id?: string | null
          source_type: string
          test_id: string
          variant?: string
        }
        Update: {
          custom_data?: Json | null
          id?: string
          points?: number
          sort_order?: number
          source_id?: string | null
          source_type?: string
          test_id?: string
          variant?: string
        }
        Relationships: [
          {
            foreignKeyName: "predefined_test_items_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "predefined_tests"
            referencedColumns: ["id"]
          },
        ]
      }
      predefined_tests: {
        Row: {
          chapter_id: string | null
          created_at: string
          description: string
          difficulty: string
          id: string
          sort_order: number
          time_limit_minutes: number | null
          title: string
          variant_mode: string
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          created_at?: string
          description?: string
          difficulty?: string
          id?: string
          sort_order?: number
          time_limit_minutes?: number | null
          title: string
          variant_mode?: string
        }
        Update: {
          chapter_id?: string | null
          created_at?: string
          description?: string
          difficulty?: string
          id?: string
          sort_order?: number
          time_limit_minutes?: number | null
          title?: string
          variant_mode?: string
        }
        Relationships: [
          {
            foreignKeyName: "predefined_tests_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "test_chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      problem_chapters: {
        Row: {
          grade: number
          icon: string
          id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          grade?: number
          icon?: string
          id: string
          sort_order?: number
          title: string
        }
        Update: {
          grade?: number
          icon?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      problems: {
        Row: {
          chapter_id: string
          description: string
          difficulty: string
          hint: string | null
          id: string
          is_premium: boolean
          solution: string
          sort_order: number
          test_cases: NonNullable<Json>
          title: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          description: string
          difficulty?: string
          hint?: string | null
          id: string
          is_premium?: boolean
          solution?: string
          sort_order?: number
          test_cases?: NonNullable<Json>
          title: string
          xp_reward?: number
        }
        Update: {
          chapter_id?: string
          description?: string
          difficulty?: string
          hint?: string | null
          id?: string
          is_premium?: boolean
          solution?: string
          sort_order?: number
          test_cases?: NonNullable<Json>
          title?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "problems_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "problem_chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          ads_last_reset: string
          ads_watched_today: number
          avatar_url: string | null
          best_streak: number
          created_at: string
          display_name: string | null
          first_name: string | null
          has_real_password: boolean
          id: string
          is_premium: boolean
          is_teacher: boolean
          last_activity_date: string
          last_comeback_shown_at: string | null
          last_evening_reminder_at: string | null
          last_friday_boost_at: string | null
          last_life_refill_at: string | null
          last_name: string | null
          last_teacher_reminder_at: string | null
          last_unverified_teacher_reminder_at: string | null
          last_weekly_reminder_at: string | null
          lives: number
          lives_refilled_dialog_shown_at: string | null
          lives_updated_at: string | null
          nickname: string | null
          premium_manual: boolean
          premium_manual_by: string | null
          premium_manual_until: string | null
          school_id: string | null
          start_grade: number | null
          streak: number
          study_grade: number | null
          teacher_status: string | null
          updated_at: string
          user_id: string
          verification_method: string | null
          xp: number
        }
        ComputedFields: never
        Insert: {
          ads_last_reset?: string
          ads_watched_today?: number
          avatar_url?: string | null
          best_streak?: number
          created_at?: string
          display_name?: string | null
          first_name?: string | null
          has_real_password?: boolean
          id?: string
          is_premium?: boolean
          is_teacher?: boolean
          last_activity_date?: string
          last_comeback_shown_at?: string | null
          last_evening_reminder_at?: string | null
          last_friday_boost_at?: string | null
          last_life_refill_at?: string | null
          last_name?: string | null
          last_teacher_reminder_at?: string | null
          last_unverified_teacher_reminder_at?: string | null
          last_weekly_reminder_at?: string | null
          lives?: number
          lives_refilled_dialog_shown_at?: string | null
          lives_updated_at?: string | null
          nickname?: string | null
          premium_manual?: boolean
          premium_manual_by?: string | null
          premium_manual_until?: string | null
          school_id?: string | null
          start_grade?: number | null
          streak?: number
          study_grade?: number | null
          teacher_status?: string | null
          updated_at?: string
          user_id: string
          verification_method?: string | null
          xp?: number
        }
        Update: {
          ads_last_reset?: string
          ads_watched_today?: number
          avatar_url?: string | null
          best_streak?: number
          created_at?: string
          display_name?: string | null
          first_name?: string | null
          has_real_password?: boolean
          id?: string
          is_premium?: boolean
          is_teacher?: boolean
          last_activity_date?: string
          last_comeback_shown_at?: string | null
          last_evening_reminder_at?: string | null
          last_friday_boost_at?: string | null
          last_life_refill_at?: string | null
          last_name?: string | null
          last_teacher_reminder_at?: string | null
          last_unverified_teacher_reminder_at?: string | null
          last_weekly_reminder_at?: string | null
          lives?: number
          lives_refilled_dialog_shown_at?: string | null
          lives_updated_at?: string | null
          nickname?: string | null
          premium_manual?: boolean
          premium_manual_by?: string | null
          premium_manual_until?: string | null
          school_id?: string | null
          start_grade?: number | null
          streak?: number
          study_grade?: number | null
          teacher_status?: string | null
          updated_at?: string
          user_id?: string
          verification_method?: string | null
          xp?: number
        }
        Relationships: []
      }
      skip_unlocked_lessons: {
        Row: {
          id: string
          lesson_id: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          lesson_id: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          id?: string
          lesson_id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      student_competency_notes: {
        Row: {
          created_at: string
          id: string
          manual_level: number | null
          note: string
          student_id: string
          target_id: string
          target_type: string
          teacher_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          manual_level?: number | null
          note?: string
          student_id: string
          target_id: string
          target_type: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          manual_level?: number | null
          note?: string
          student_id?: string
          target_id?: string
          target_type?: string
          teacher_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      student_competency_scores: {
        Row: {
          attempts: number
          correct: number
          id: string
          last_updated: string
          max_sum: number
          microcompetency_id: string
          score_sum: number
          self_max_sum: number
          self_score_sum: number
          test_max_sum: number
          test_score_sum: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          correct?: number
          id?: string
          last_updated?: string
          max_sum?: number
          microcompetency_id: string
          score_sum?: number
          self_max_sum?: number
          self_score_sum?: number
          test_max_sum?: number
          test_score_sum?: number
          user_id: string
        }
        Update: {
          attempts?: number
          correct?: number
          id?: string
          last_updated?: string
          max_sum?: number
          microcompetency_id?: string
          score_sum?: number
          self_max_sum?: number
          self_score_sum?: number
          test_max_sum?: number
          test_score_sum?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_competency_scores_microcompetency_id_fkey"
            columns: ["microcompetency_id"]
            isOneToOne: false
            referencedRelation: "microcompetencies"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      tandem_invites: {
        Row: {
          challenge_id: string
          created_at: string
          from_student: string
          id: string
          status: string
          to_student: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          created_at?: string
          from_student: string
          id?: string
          status?: string
          to_student: string
        }
        Update: {
          challenge_id?: string
          created_at?: string
          from_student?: string
          id?: string
          status?: string
          to_student?: string
        }
        Relationships: [
          {
            foreignKeyName: "tandem_invites_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      tandem_team_members: {
        Row: {
          challenge_id: string
          id: string
          student_id: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          id?: string
          student_id: string
          team_id: string
        }
        Update: {
          challenge_id?: string
          id?: string
          student_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tandem_team_members_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tandem_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "tandem_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      tandem_teams: {
        Row: {
          challenge_id: string
          class_id: string
          code_text: string
          created_at: string
          id: string
          solved_at: string | null
          updated_at: string
          ydoc_state: string | null
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          class_id: string
          code_text?: string
          created_at?: string
          id?: string
          solved_at?: string | null
          updated_at?: string
          ydoc_state?: string | null
        }
        Update: {
          challenge_id?: string
          class_id?: string
          code_text?: string
          created_at?: string
          id?: string
          solved_at?: string | null
          updated_at?: string
          ydoc_state?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tandem_teams_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_classes: {
        Row: {
          created_at: string
          id: string
          join_code: string
          name: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          join_code: string
          name: string
          teacher_id: string
        }
        Update: {
          created_at?: string
          id?: string
          join_code?: string
          name?: string
          teacher_id?: string
        }
        Relationships: []
      }
      teacher_invite_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          is_active: boolean
          label: string | null
          max_uses: number
          used_count: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string | null
          max_uses?: number
          used_count?: number
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string | null
          max_uses?: number
          used_count?: number
        }
        Relationships: []
      }
      teacher_referral_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          teacher_id: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          teacher_id: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          teacher_id?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      teacher_verification_messages: {
        Row: {
          attachment_url: string | null
          created_at: string
          id: string
          message: string
          request_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          created_at?: string
          id?: string
          message?: string
          request_id: string
          sender_id: string
        }
        Update: {
          attachment_url?: string | null
          created_at?: string
          id?: string
          message?: string
          request_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_verification_messages_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "teacher_verification_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_verification_requests: {
        Row: {
          admin_notes: string | null
          contact_email: string | null
          created_at: string
          data: Json | null
          id: string
          method: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          contact_email?: string | null
          created_at?: string
          data?: Json | null
          id?: string
          method: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          contact_email?: string | null
          created_at?: string
          data?: Json | null
          id?: string
          method?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      test_answers: {
        Row: {
          ai_reviewed: boolean
          answer_data: Json | null
          feedback: string | null
          id: string
          max_points: number | null
          score: number | null
          submission_id: string
          test_item_id: string
        }
        ComputedFields: never
        Insert: {
          ai_reviewed?: boolean
          answer_data?: Json | null
          feedback?: string | null
          id?: string
          max_points?: number | null
          score?: number | null
          submission_id: string
          test_item_id: string
        }
        Update: {
          ai_reviewed?: boolean
          answer_data?: Json | null
          feedback?: string | null
          id?: string
          max_points?: number | null
          score?: number | null
          submission_id?: string
          test_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_answers_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "test_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_answers_test_item_id_fkey"
            columns: ["test_item_id"]
            isOneToOne: false
            referencedRelation: "test_items"
            referencedColumns: ["id"]
          },
        ]
      }
      test_assignments: {
        Row: {
          assigned_at: string
          class_id: string
          due_date: string | null
          id: string
          is_active: boolean
          scores_released: boolean
          test_id: string
          window_minutes: number | null
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          class_id: string
          due_date?: string | null
          id?: string
          is_active?: boolean
          scores_released?: boolean
          test_id: string
          window_minutes?: number | null
        }
        Update: {
          assigned_at?: string
          class_id?: string
          due_date?: string | null
          id?: string
          is_active?: boolean
          scores_released?: boolean
          test_id?: string
          window_minutes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "test_assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "teacher_classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_assignments_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      test_chapters: {
        Row: {
          icon: string
          id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          icon?: string
          id: string
          sort_order?: number
          title: string
        }
        Update: {
          icon?: string
          id?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      test_items: {
        Row: {
          custom_data: Json | null
          id: string
          points: number
          sort_order: number
          source_id: string | null
          source_type: string
          test_id: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          custom_data?: Json | null
          id?: string
          points?: number
          sort_order?: number
          source_id?: string | null
          source_type: string
          test_id: string
          variant?: string
        }
        Update: {
          custom_data?: Json | null
          id?: string
          points?: number
          sort_order?: number
          source_id?: string | null
          source_type?: string
          test_id?: string
          variant?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_items_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      test_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          sender_id: string
          test_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender_id: string
          test_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender_id?: string
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_messages_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      test_shares: {
        Row: {
          created_at: string
          id: string
          shared_by: string
          shared_with: string
          test_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          shared_by: string
          shared_with: string
          test_id: string
        }
        Update: {
          created_at?: string
          id?: string
          shared_by?: string
          shared_with?: string
          test_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_shares_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      test_submissions: {
        Row: {
          assignment_id: string
          auto_graded: boolean
          auto_submitted_reason: string | null
          device_blocked_at: string | null
          device_change_count: number
          device_label: string | null
          device_token: string | null
          device_unlock_allowed: boolean
          draft_answers: Json | null
          draft_updated_at: string | null
          id: string
          late_submission: boolean
          leave_count: number
          max_score: number | null
          roster_number: number | null
          started_at: string
          status: string
          student_id: string
          submitted_at: string | null
          total_score: number | null
          variant: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          auto_graded?: boolean
          auto_submitted_reason?: string | null
          device_blocked_at?: string | null
          device_change_count?: number
          device_label?: string | null
          device_token?: string | null
          device_unlock_allowed?: boolean
          draft_answers?: Json | null
          draft_updated_at?: string | null
          id?: string
          late_submission?: boolean
          leave_count?: number
          max_score?: number | null
          roster_number?: number | null
          started_at?: string
          status?: string
          student_id: string
          submitted_at?: string | null
          total_score?: number | null
          variant?: string
        }
        Update: {
          assignment_id?: string
          auto_graded?: boolean
          auto_submitted_reason?: string | null
          device_blocked_at?: string | null
          device_change_count?: number
          device_label?: string | null
          device_token?: string | null
          device_unlock_allowed?: boolean
          draft_answers?: Json | null
          draft_updated_at?: string | null
          id?: string
          late_submission?: boolean
          leave_count?: number
          max_score?: number | null
          roster_number?: number | null
          started_at?: string
          status?: string
          student_id?: string
          submitted_at?: string | null
          total_score?: number | null
          variant?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "test_assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      tests: {
        Row: {
          ai_grading_item_ids: string[]
          allow_run_tests: boolean
          anti_cheat_mode: string
          created_at: string
          id: string
          office_points: number
          require_fullscreen: boolean
          teacher_id: string
          time_limit_minutes: number | null
          title: string
          updated_at: string
          variant_mode: string
        }
        ComputedFields: never
        Insert: {
          ai_grading_item_ids?: string[]
          allow_run_tests?: boolean
          anti_cheat_mode?: string
          created_at?: string
          id?: string
          office_points?: number
          require_fullscreen?: boolean
          teacher_id: string
          time_limit_minutes?: number | null
          title: string
          updated_at?: string
          variant_mode?: string
        }
        Update: {
          ai_grading_item_ids?: string[]
          allow_run_tests?: boolean
          anti_cheat_mode?: string
          created_at?: string
          id?: string
          office_points?: number
          require_fullscreen?: boolean
          teacher_id?: string
          time_limit_minutes?: number | null
          title?: string
          updated_at?: string
          variant_mode?: string
        }
        Relationships: []
      }
      user_email_reminders: {
        Row: {
          created_at: string
          dismissed_forever: boolean
          last_shown_date: string | null
          real_email: string | null
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dismissed_forever?: boolean
          last_shown_date?: string | null
          real_email?: string | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          dismissed_forever?: boolean
          last_shown_date?: string | null
          real_email?: string | null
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
      web_ads_config: {
        Row: {
          enabled: boolean
          id: number
          publisher_id: string
          site_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          id?: number
          publisher_id?: string
          site_id?: string
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          id?: number
          publisher_id?: string
          site_id?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      problems_public: {
        Row: {
          chapter_id: string | null
          description: string | null
          difficulty: string | null
          hint: string | null
          id: string | null
          is_premium: boolean | null
          sort_order: number | null
          test_cases: Json | null
          title: string | null
          xp_reward: number | null
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          description?: string | null
          difficulty?: string | null
          hint?: string | null
          id?: string | null
          is_premium?: boolean | null
          sort_order?: number | null
          test_cases?: Json | null
          title?: string | null
          xp_reward?: number | null
        }
        Update: {
          chapter_id?: string | null
          description?: string | null
          difficulty?: string | null
          hint?: string | null
          id?: string | null
          is_premium?: boolean | null
          sort_order?: number | null
          test_cases?: Json | null
          title?: string | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "problems_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "problem_chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      public_profiles: {
        Row: {
          avatar_url: string | null
          display_name: string | null
          is_teacher: boolean | null
          nickname: string | null
          school_id: string | null
          streak: number | null
          user_id: string | null
          xp: number | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          display_name?: string | null
          is_teacher?: boolean | null
          nickname?: string | null
          school_id?: string | null
          streak?: number | null
          user_id?: string | null
          xp?: number | null
        }
        Update: {
          avatar_url?: string | null
          display_name?: string | null
          is_teacher?: boolean | null
          nickname?: string | null
          school_id?: string | null
          streak?: number | null
          user_id?: string | null
          xp?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      _tandem_alias: { Args: { _uid: string }; Returns: string }
      _tandem_build_random: {
        Args: { _challenge_id: string }
        Returns: undefined
      }
      _tandem_teacher_check: {
        Args: { _challenge_id: string }
        Returns: string
      }
      accept_co_teacher_invite: { Args: { p_code: string }; Returns: Json }
      admin_get_anomalies: { Args: { p_days?: number }; Returns: Json }
      admin_get_stats: { Args: { p_days?: number }; Returns: Json }
      admin_recompute_xp: { Args: { p_user_id: string }; Returns: Json }
      admin_set_premium: {
        Args: { p_premium: boolean; p_user_id: string }
        Returns: undefined
      }
      allow_submission_new_device: {
        Args: { p_submission_id: string }
        Returns: undefined
      }
      approve_teacher_request: {
        Args: { p_notes?: string; p_request_id: string }
        Returns: undefined
      }
      award_progress: {
        Args: {
          p_allow_redo?: boolean
          p_client_version?: string
          p_item_id: string
          p_score: number
          p_via_solution?: boolean
        }
        Returns: Json
      }
      backfill_competency_scores: { Args: { p_user_id: string }; Returns: Json }
      can_access_test_chat: {
        Args: { _test_id: string; _user_id: string }
        Returns: boolean
      }
      can_grade_assignment: {
        Args: { _assignment_id: string; _user_id: string }
        Returns: boolean
      }
      can_teacher_view_student: {
        Args: { p_student_id: string; p_teacher_id: string }
        Returns: boolean
      }
      can_teacher_view_test: {
        Args: { _test_id: string; _user_id: string }
        Returns: boolean
      }
      claim_submission_device: {
        Args: { p_label: string; p_submission_id: string; p_token: string }
        Returns: string
      }
      create_co_teacher_invite: { Args: { p_class_id: string }; Returns: Json }
      deactivate_teacher_mode: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      duplicate_test: { Args: { p_test_id: string }; Returns: string }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      expire_manual_premium: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      find_class_by_join_code: {
        Args: { p_code: string }
        Returns: {
          id: string
          name: string
        }[]
      }
      get_assigned_slot_for_student: {
        Args: { p_assignment_id: string }
        Returns: {
          roster_number: number
          variant: string
        }[]
      }
      get_assigned_variant_for_student: {
        Args: { p_assignment_id: string }
        Returns: string
      }
      get_class_basic_info: {
        Args: { p_class_id: string }
        Returns: {
          id: string
          name: string
        }[]
      }
      get_class_leaderboard: {
        Args: { p_class_id: string }
        Returns: {
          avatar_url: string
          display_name: string
          nickname: string
          school_id: string
          streak: number
          user_id: string
          xp: number
        }[]
      }
      get_class_teachers: {
        Args: { p_class_id: string }
        Returns: {
          display_name: string
          role: string
          user_id: string
        }[]
      }
      get_eval_exercise_for_student: {
        Args: { p_id: string }
        Returns: {
          blanks: Json
          code_template: string
          correct_option_id: string
          explanation: string
          hint: string
          id: string
          is_true: boolean
          lesson_id: string
          lines: Json
          options: Json
          question: string
          sort_order: number
          statement: string
          test_cases: Json
          type: string
        }[]
      }
      get_eval_exercises_for_teacher: {
        Args: { p_ids?: string[]; p_lesson_id?: string }
        Returns: {
          blanks: Json | null
          code_template: string | null
          correct_option_id: string | null
          explanation: string | null
          id: string
          is_true: boolean | null
          lesson_id: string
          lines: Json | null
          options: Json | null
          question: string
          solution: string | null
          sort_order: number
          statement: string | null
          test_cases: Json | null
          type: string
        }[]
        SetofOptions: {
          from: "*"
          to: "eval_exercises"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_exercises_for_student: {
        Args: { p_ids: string[] }
        Returns: {
          blanks: Json
          code_template: string
          id: string
          lesson_id: string
          lines: Json
          options: Json
          pairs: Json
          question: string
          sort_order: number
          statement: string
          type: string
          xp: number
        }[]
      }
      get_my_colleagues: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          user_id: string
        }[]
      }
      get_problem_solution: { Args: { p_id: string }; Returns: string }
      get_problems_catalog: {
        Args: Record<PropertyKey, never>
        Returns: {
          chapter_id: string
          description: string
          difficulty: string
          hint: string
          id: string
          is_premium: boolean
          sort_order: number
          test_cases: Json
          title: string
          xp_reward: number
        }[]
      }
      get_shared_tests: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          owner_name: string
          shared_at: string
          time_limit_minutes: number
          title: string
          variant_mode: string
        }[]
      }
      get_student_competency_coverage: {
        Args: { p_user_id: string }
        Returns: {
          lessons_done: number
          lessons_total: number
          problems_done: number
          problems_total: number
          specific_id: string
        }[]
      }
      get_student_competency_profile:
        | {
            Args: { p_user_id: string }
            Returns: {
              attempts: number
              general_code: string
              general_id: string
              general_title: string
              mastery: number
              max_sum: number
              score_sum: number
              specific_code: string
              specific_id: string
              specific_title: string
            }[]
          }
        | {
            Args: { p_mode?: string; p_user_id: string }
            Returns: {
              attempts: number
              general_code: string
              general_id: string
              general_title: string
              has_micro: boolean
              mastery: number
              max_sum: number
              score_sum: number
              specific_code: string
              specific_id: string
              specific_title: string
            }[]
          }
      get_students_for_teacher: {
        Args: { p_student_ids: string[] }
        Returns: {
          avatar_url: string
          display_name: string
          first_name: string
          last_name: string
          streak: number
          user_id: string
          xp: number
        }[]
      }
      get_submission_review: {
        Args: { p_submission_id: string }
        Returns: {
          answer_data: Json
          answer_id: string
          blanks: Json
          code_template: string
          correct_answer: string
          correct_option_id: string
          explanation: string
          feedback: string
          is_true: boolean
          item_type: string
          lines: Json
          max_points: number
          options: Json
          question: string
          score: number
          sort_order: number
          source_type: string
          statement: string
          test_item_id: string
        }[]
      }
      get_test_items_for_student: {
        Args: { p_assignment_id: string; p_variant: string }
        Returns: {
          blanks: Json
          code_template: string
          id: string
          item_type: string
          lines: Json
          options: Json
          pairs: Json
          points: number
          question: string
          sort_order: number
          source_id: string
          source_type: string
          statement: string
          test_id: string
        }[]
      }
      get_test_messages: {
        Args: { p_test_id: string }
        Returns: {
          body: string
          created_at: string
          id: string
          sender_id: string
          sender_name: string
        }[]
      }
      get_test_roster_allocations: {
        Args: { p_assignment_id: string }
        Returns: {
          display_name: string
          first_name: string
          last_name: string
          roster_number: number
          status: string
          student_id: string
          submission_id: string
          submitted_at: string
          variant: string
        }[]
      }
      get_upper_grade_xp: {
        Args: { p_user_ids: string[] }
        Returns: {
          grade: number
          user_id: string
          xp: number
        }[]
      }
      has_premium_access: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_leave_count: {
        Args: { p_submission_id: string }
        Returns: number
      }
      is_ai_teacher: { Args: { _user_id: string }; Returns: boolean }
      is_class_member: {
        Args: { _class_id: string; _user_id: string }
        Returns: boolean
      }
      is_class_owner: {
        Args: { _class_id: string; _user_id: string }
        Returns: boolean
      }
      is_class_teacher: {
        Args: { _class_id: string; _user_id: string }
        Returns: boolean
      }
      is_tandem_member: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
      is_verified_teacher: { Args: { _user_id: string }; Returns: boolean }
      join_class_with_code: {
        Args: { p_code: string }
        Returns: {
          id: string
          name: string
        }[]
      }
      mark_submission_interrupted: {
        Args: { p_submission_id: string }
        Returns: undefined
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      notify_ai_teacher_expiry: {
        Args: Record<PropertyKey, never>
        Returns: {
          body: string
          title: string
          user_id: string
        }[]
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      recalculate_competency_scores: {
        Args: { p_items: Json; p_user_id: string }
        Returns: undefined
      }
      record_activity: { Args: Record<PropertyKey, never>; Returns: Json }
      redeem_coupon_atomic: {
        Args: { p_code: string; p_user_id: string }
        Returns: Json
      }
      reject_teacher_request: {
        Args: { p_notes?: string; p_request_id: string }
        Returns: undefined
      }
      remove_co_teacher: {
        Args: { p_class_id: string; p_teacher_id: string }
        Returns: undefined
      }
      request_teacher_status: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      restore_progress: { Args: { p_items: Json }; Returns: Json }
      resume_interrupted_submission: {
        Args: { p_submission_id: string }
        Returns: undefined
      }
      revoke_teacher_status: { Args: { p_user_id: string }; Returns: undefined }
      save_challenge_group: {
        Args: {
          _class_id: string
          _due_date: string
          _ids: string[]
          _is_draft: boolean
          _items: Json
          _publish_at: string
          _rotation: number
          _tandem_enabled: boolean
          _tandem_mode: string
          _title: string
        }
        Returns: undefined
      }
      save_submission_draft: {
        Args: { p_answers: Json; p_submission_id: string }
        Returns: undefined
      }
      share_test: {
        Args: { p_teacher_ids: string[]; p_test_id: string }
        Returns: Json
      }
      source_in_accessible_test: {
        Args: { _source_id: string }
        Returns: boolean
      }
      student_can_view_test: { Args: { p_test_id: string }; Returns: boolean }
      submit_teacher_verification: {
        Args: { p_data?: Json; p_method: string }
        Returns: Json
      }
      tandem_assign_random: {
        Args: { _challenge_id: string }
        Returns: undefined
      }
      tandem_can_use_topic: { Args: { _topic: string }; Returns: boolean }
      tandem_get_state: { Args: { _challenge_id: string }; Returns: Json }
      tandem_invite: {
        Args: { _challenge_id: string; _to: string }
        Returns: undefined
      }
      tandem_mark_solved: { Args: { _team_id: string }; Returns: undefined }
      tandem_respond_invite: {
        Args: { _accept: boolean; _invite_id: string }
        Returns: undefined
      }
      tandem_save: {
        Args: { _code_text: string; _team_id: string; _ydoc_state: string }
        Returns: undefined
      }
      tandem_set_teams: {
        Args: { _challenge_id: string; _teams: Json }
        Returns: undefined
      }
      tandem_teacher_overview: {
        Args: { _challenge_id: string }
        Returns: Json
      }
      teacher_owns_test_item: {
        Args: { p_teacher_id: string; p_test_item_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
