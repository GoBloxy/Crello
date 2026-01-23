export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    email: string
                    full_name: string | null
                    avatar_url: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id: string
                    email: string
                    full_name?: string | null
                    avatar_url?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    email?: string
                    full_name?: string | null
                    avatar_url?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
            boards: {
                Row: {
                    id: string
                    title: string
                    description: string | null
                    background: string
                    starred: boolean
                    owner_id: string
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    title: string
                    description?: string | null
                    background?: string
                    starred?: boolean
                    owner_id: string
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    title?: string
                    description?: string | null
                    background?: string
                    starred?: boolean
                    owner_id?: string
                    created_at?: string
                    updated_at?: string
                }
            }
            board_members: {
                Row: {
                    id: string
                    board_id: string
                    user_id: string
                    role: 'admin' | 'member'
                    joined_at: string
                }
                Insert: {
                    id?: string
                    board_id: string
                    user_id: string
                    role?: 'admin' | 'member'
                    joined_at?: string
                }
                Update: {
                    id?: string
                    board_id?: string
                    user_id?: string
                    role?: 'admin' | 'member'
                    joined_at?: string
                }
            }
            lists: {
                Row: {
                    id: string
                    title: string
                    position: number
                    board_id: string
                    archived: boolean
                    created_at: string
                }
                Insert: {
                    id?: string
                    title: string
                    position: number
                    board_id: string
                    archived?: boolean
                    created_at?: string
                }
                Update: {
                    id?: string
                    title?: string
                    position?: number
                    board_id?: string
                    archived?: boolean
                    created_at?: string
                }
            }
            cards: {
                Row: {
                    id: string
                    title: string
                    description: string | null
                    position: number
                    list_id: string
                    cover_color: string | null
                    cover_image_url: string | null
                    due_date: string | null
                    completed: boolean
                    archived: boolean
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    title: string
                    description?: string | null
                    position: number
                    list_id: string
                    cover_color?: string | null
                    cover_image_url?: string | null
                    due_date?: string | null
                    completed?: boolean
                    archived?: boolean
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    title?: string
                    description?: string | null
                    position?: number
                    list_id?: string
                    cover_color?: string | null
                    cover_image_url?: string | null
                    due_date?: string | null
                    completed?: boolean
                    archived?: boolean
                    created_at?: string
                    updated_at?: string
                }
            }
            labels: {
                Row: {
                    id: string
                    name: string | null
                    color: string
                    board_id: string
                }
                Insert: {
                    id?: string
                    name?: string | null
                    color: string
                    board_id: string
                }
                Update: {
                    id?: string
                    name?: string | null
                    color?: string
                    board_id?: string
                }
            }
            card_labels: {
                Row: {
                    id: string
                    card_id: string
                    label_id: string
                }
                Insert: {
                    id?: string
                    card_id: string
                    label_id: string
                }
                Update: {
                    id?: string
                    card_id?: string
                    label_id?: string
                }
            }
            card_members: {
                Row: {
                    id: string
                    card_id: string
                    user_id: string
                    assigned_at: string
                }
                Insert: {
                    id?: string
                    card_id: string
                    user_id: string
                    assigned_at?: string
                }
                Update: {
                    id?: string
                    card_id?: string
                    user_id?: string
                    assigned_at?: string
                }
            }
            checklists: {
                Row: {
                    id: string
                    title: string
                    position: number
                    card_id: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    title: string
                    position: number
                    card_id: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    title?: string
                    position?: number
                    card_id?: string
                    created_at?: string
                }
            }
            checklist_items: {
                Row: {
                    id: string
                    text: string
                    checked: boolean
                    position: number
                    checklist_id: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    text: string
                    checked?: boolean
                    position: number
                    checklist_id: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    text?: string
                    checked?: boolean
                    position?: number
                    checklist_id?: string
                    created_at?: string
                }
            }
            comments: {
                Row: {
                    id: string
                    text: string
                    card_id: string
                    user_id: string
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    text: string
                    card_id: string
                    user_id: string
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    text?: string
                    card_id?: string
                    user_id?: string
                    created_at?: string
                    updated_at?: string
                }
            }
            attachments: {
                Row: {
                    id: string
                    filename: string
                    file_url: string
                    file_type: string | null
                    file_size: number | null
                    card_id: string
                    uploaded_by: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    filename: string
                    file_url: string
                    file_type?: string | null
                    file_size?: number | null
                    card_id: string
                    uploaded_by: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    filename?: string
                    file_url?: string
                    file_type?: string | null
                    file_size?: number | null
                    card_id?: string
                    uploaded_by?: string
                    created_at?: string
                }
            }
            activities: {
                Row: {
                    id: string
                    action: string
                    data: Json | null
                    card_id: string | null
                    board_id: string
                    user_id: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    action: string
                    data?: Json | null
                    card_id?: string | null
                    board_id: string
                    user_id?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    action?: string
                    data?: Json | null
                    card_id?: string | null
                    board_id?: string
                    user_id?: string | null
                    created_at?: string
                }
            }
            checklist_sub_items: {
                Row: {
                    id: string
                    text: string
                    checked: boolean
                    position: number
                    parent_item_id: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    text: string
                    checked?: boolean
                    position: number
                    parent_item_id: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    text?: string
                    checked?: boolean
                    position?: number
                    parent_item_id?: string
                    created_at?: string
                }
            }
            user_subitem_completions: {
                Row: {
                    id: string
                    user_id: string
                    sub_item_id: string
                    completed_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    sub_item_id: string
                    completed_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    sub_item_id?: string
                    completed_at?: string
                }
            }
            board_invitations: {
                Row: {
                    id: string
                    board_id: string
                    invite_code: string
                    created_by: string | null
                    expires_at: string | null
                    max_uses: number | null
                    use_count: number
                    role: 'admin' | 'member'
                    is_active: boolean
                    created_at: string
                }
                Insert: {
                    id?: string
                    board_id: string
                    invite_code: string
                    created_by?: string | null
                    expires_at?: string | null
                    max_uses?: number | null
                    use_count?: number
                    role?: 'admin' | 'member'
                    is_active?: boolean
                    created_at?: string
                }
                Update: {
                    id?: string
                    board_id?: string
                    invite_code?: string
                    created_by?: string | null
                    expires_at?: string | null
                    max_uses?: number | null
                    use_count?: number
                    role?: 'admin' | 'member'
                    is_active?: boolean
                    created_at?: string
                }
            }
            member_ratings: {
                Row: {
                    id: string
                    board_id: string
                    rated_user_id: string
                    rater_user_id: string
                    rating: number
                    comment: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    board_id: string
                    rated_user_id: string
                    rater_user_id: string
                    rating: number
                    comment?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    board_id?: string
                    rated_user_id?: string
                    rater_user_id?: string
                    rating?: number
                    comment?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
            member_performance: {
                Row: {
                    id: string
                    board_id: string
                    user_id: string
                    tasks_assigned: number
                    tasks_completed: number
                    checklist_items_completed: number
                    avg_rating: number
                    total_ratings: number
                    last_activity_at: string | null
                    updated_at: string
                }
                Insert: {
                    id?: string
                    board_id: string
                    user_id: string
                    tasks_assigned?: number
                    tasks_completed?: number
                    checklist_items_completed?: number
                    avg_rating?: number
                    total_ratings?: number
                    last_activity_at?: string | null
                    updated_at?: string
                }
                Update: {
                    id?: string
                    board_id?: string
                    user_id?: string
                    tasks_assigned?: number
                    tasks_completed?: number
                    checklist_items_completed?: number
                    avg_rating?: number
                    total_ratings?: number
                    last_activity_at?: string | null
                    updated_at?: string
                }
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
    }
}

// Helper types for easier usage
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Convenience type aliases
export type Profile = Tables<'profiles'>
export type Board = Tables<'boards'>
export type BoardMember = Tables<'board_members'>
export type List = Tables<'lists'>
export type Card = Tables<'cards'>
export type Label = Tables<'labels'>
export type CardLabel = Tables<'card_labels'>
export type CardMember = Tables<'card_members'>
export type Checklist = Tables<'checklists'>
export type ChecklistItem = Tables<'checklist_items'>
export type ChecklistSubItem = Tables<'checklist_sub_items'>
export type UserSubItemCompletion = Tables<'user_subitem_completions'>
export type Comment = Tables<'comments'>
export type Attachment = Tables<'attachments'>
export type Activity = Tables<'activities'>

// Extended types with relations
export type BoardWithLists = Board & {
    lists: ListWithCards[]
    labels: Label[]
    members: (BoardMember & { profile: Profile })[]
}

export type ListWithCards = List & {
    cards: CardWithDetails[]
}

export type CardWithDetails = Card & {
    labels: Label[]
    members: Profile[]
    checklists: (Checklist & {
        items: (ChecklistItem & {
            sub_items: ChecklistSubItem[]
        })[]
    })[]
    comments: (Comment & { user: Profile })[]
    attachments: Attachment[]
}
