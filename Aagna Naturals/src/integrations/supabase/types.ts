export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// -------------------------------------------------------
// MAIN DATABASE SCHEMA
// -------------------------------------------------------

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }

  public: {
    Tables: {

      /* -----------------------------
          CONTACT MESSAGES
      ----------------------------- */
      contact_messages: {
        Row: {
          id: string
          name: string
          email: string
          phone: string | null
          subject: string
          message: string
          created_at: string | null
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone?: string | null
          subject: string
          message: string
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string | null
          subject?: string
          message?: string
          created_at?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          BLOGS
      ----------------------------- */
      blogs: {
        Row: {
          id: string
          title: string
          content: string
          excerpt: string | null
          author_id: string
          image_url: string | null
          media: Json
          is_published: boolean | null
          created_at: string | null
          updated_at: string | null
          category: string | null
        }
        Insert: {
          id?: string
          title: string
          content: string
          excerpt?: string | null
          author_id: string
          image_url?: string | null
          media?: Json
          is_published?: boolean | null
          created_at?: string | null
          updated_at?: string | null
          category?: string | null
        }
        Update: {
          id?: string
          title?: string
          content?: string
          excerpt?: string | null
          author_id?: string
          image_url?: string | null
          media?: Json
          is_published?: boolean | null
          created_at?: string | null
          updated_at?: string | null
          category?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          CART ITEMS
      ----------------------------- */
      cart_items: {
        Row: {
          id: string
          user_id: string
          product_id: string
          quantity: number
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          quantity?: number
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          quantity?: number
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            referencedRelation: "products"
            referencedColumns: ["id"]
          }
        ]
      }

      /* -----------------------------
          ORDER ITEMS
      ----------------------------- */
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          product_name: string
          quantity: number
          price: number
          created_at: string | null
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          product_name: string
          quantity: number
          price: number
          created_at?: string | null
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          product_name?: string
          quantity?: number
          price?: number
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            referencedRelation: "products"
            referencedColumns: ["id"]
          }
        ]
      }

      /* -----------------------------
          ORDERS
      ----------------------------- */
      orders: {
        Row: {
          id: string
          user_id: string
          total_amount: number
          payment_status: string
          delivery_status: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          total_amount: number
          payment_status?: string
          delivery_status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          total_amount?: number
          payment_status?: string
          delivery_status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          PRACTITIONERS
      ----------------------------- */
      practitioners: {
        Row: {
          id: string
          name: string
          specialization: string
          bio: string | null
          image_url: string | null
          email: string | null
          phone: string | null
          is_active: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          specialization: string
          bio?: string | null
          image_url?: string | null
          email?: string | null
          phone?: string | null
          is_active?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          specialization?: string
          bio?: string | null
          image_url?: string | null
          email?: string | null
          phone?: string | null
          is_active?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          PRODUCTS
      ----------------------------- */
      products: {
        Row: {
          id: string
          name: string
          description: string | null
          benefits: string | null
          ingredients: string | null
          usage_instructions: string | null
          price: number
          stock_count: number
          image_url: string | null
          is_active: boolean | null
          category: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          benefits?: string | null
          ingredients?: string | null
          usage_instructions?: string | null
          price: number
          stock_count?: number
          image_url?: string | null
          is_active?: boolean | null
          category?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          benefits?: string | null
          ingredients?: string | null
          usage_instructions?: string | null
          price?: number
          stock_count?: number
          image_url?: string | null
          is_active?: boolean | null
          category?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          PROFILES
      ----------------------------- */
      profiles: {
        Row: {
          id: string
          name: string
          phone: string | null
          address: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: string
          name: string
          phone?: string | null
          address?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          phone?: string | null
          address?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          PRODUCT REVIEWS
      ----------------------------- */
      product_reviews: {
        Row: {
          id: string
          product_id: string
          user_id: string
          rating: number
          comment: string
          user_name: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          product_id: string
          user_id: string
          rating: number
          comment: string
          user_name?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          user_id?: string
          rating?: number
          comment?: string
          user_name?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          CLINIC SERVICES
      ----------------------------- */
      clinic_services: {
        Row: {
          id: string
          name: string
          description: string | null
          benefits: string | null
          available_days: string | null
          available_time: string | null
          phone: string | null
          email: string | null
          address: string | null
          media_url: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          benefits?: string | null
          available_days?: string | null
          available_time?: string | null
          phone?: string | null
          email?: string | null
          address?: string | null
          media_url?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          benefits?: string | null
          available_days?: string | null
          available_time?: string | null
          phone?: string | null
          email?: string | null
          address?: string | null
          media_url?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          SERVICES (Appointments)
      ----------------------------- */
      services: {
        Row: {
          id: string
          name: string
          description: string | null
          duration_minutes: number
          price: number
          is_active: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          duration_minutes: number
          price: number
          is_active?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          duration_minutes?: number
          price?: number
          is_active?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          WISHLIST TABLE (NEW)
      ----------------------------- */
      wishlist: {
        Row: {
          id: string
          user_id: string
          product_id: string
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          created_at?: string | null
        }
        Relationships: []
      }

      /* -----------------------------
          USER ROLES
      ----------------------------- */
      user_roles: {
        Row: {
          id: string
          user_id: string
          role: Database["public"]["Enums"]["app_role"]
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          role: Database["public"]["Enums"]["app_role"]
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          role?: Database["public"]["Enums"]["app_role"]
          created_at?: string | null
        }
        Relationships: []
      }
    }

    // VIEWS
    Views: {
      [_ in never]: never
    }

    // FUNCTIONS
   Functions: {
  has_role: {
    Args: {
      _user_id: string
      _role: Database["public"]["Enums"]["app_role"]
    }
    Returns: boolean
  },

  wishlist_counts: {
    Args: Record<string, never>; // or {}
    Returns: {
      product_id: string;
      like_count: number;
    }[];
  }
}



    

    // ENUMS
    Enums: {
      app_role: "admin" | "user"
    }

    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DBNoInternal = Omit<Database, "__InternalSupabase">
type PublicSchema = DBNoInternal["public"]

export type Tables<Name extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][Name]["Row"]

export type TablesInsert<Name extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][Name]["Insert"]

export type TablesUpdate<Name extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][Name]["Update"]

export type Enums<Name extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][Name]

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
