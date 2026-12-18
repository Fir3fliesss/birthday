/**
 * Guest wishes wall data access.
 *
 * @table wishes
 * @rls Anonymous and authenticated visitors can SELECT only visible, non-deleted wishes
 *      (is_visible = true AND is_deleted = false) and INSERT new visible wishes.
 *      No update or delete policy exists, so submitted wishes are immutable to clients.
 * @write Direct insert (no RPC): supabase.from("wishes").insert(...)
 * @grant SELECT, INSERT on wishes to anon and authenticated
 */
import { supabase } from "@/lib/supabase";

export interface Wish {
  /** Wish ID @format uuid */
  id: string;
  /** Display name */
  display_name: string;
  /** Wish message */
  message: string;
  /** Relationship to the honoree */
  relationship: string | null;
  /** Public visibility flag */
  is_visible: boolean;
  /** Submitted at @format date-time */
  created_at: string;
  /** Updated at @format date-time */
  updated_at: string;
  /** Soft-deleted flag */
  is_deleted: boolean;
}

/** Fields a visitor may submit. System-generated fields are omitted. */
export interface CreateWishInput {
  display_name: string;
  message: string;
  relationship?: string | null;
}

const DISPLAY_NAME_MAX = 40;
const MESSAGE_MAX = 280;
const RELATIONSHIP_MAX = 40;

function normalizeWishRow(row: Wish): Wish {
  return {
    ...row,
    relationship: row.relationship ?? null,
  };
}

/**
 * Fetch publicly visible wishes, newest first.
 * @param limit Optional maximum number of wishes to return (for a "show more" list).
 */
export async function listVisibleWishes(limit?: number): Promise<Wish[]> {
  let query = supabase
    .from("wishes")
    .select("id, display_name, message, relationship, is_visible, created_at, updated_at, is_deleted")
    .eq("is_visible", true)
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });

  if (typeof limit === "number" && limit > 0) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to load wishes: ${error.message}`);
  }

  return (data ?? []).map((row) => normalizeWishRow(row as Wish));
}

/**
 * Create a new publicly visible birthday wish.
 * Visitors are anonymous; no account, email, or phone is stored.
 * The row is always written with is_visible = true and is_deleted = false.
 */
export async function createWish(input: CreateWishInput): Promise<Wish> {
  const displayName = input.display_name.trim();
  const message = input.message.trim();
  const relationship =
    typeof input.relationship === "string" ? input.relationship.trim() : null;

  if (displayName.length < 1 || displayName.length > DISPLAY_NAME_MAX) {
    throw new Error(`Please enter a name between 1 and ${DISPLAY_NAME_MAX} characters.`);
  }
  if (message.length < 1 || message.length > MESSAGE_MAX) {
    throw new Error(`Please enter a wish between 1 and ${MESSAGE_MAX} characters.`);
  }
  if (relationship !== null && relationship.length > 0 && relationship.length > RELATIONSHIP_MAX) {
    throw new Error(`Please keep the relationship within ${RELATIONSHIP_MAX} characters.`);
  }

  const { data, error } = await supabase
    .from("wishes")
    .insert({
      display_name: displayName,
      message,
      relationship: relationship && relationship.length > 0 ? relationship : null,
      is_visible: true,
      is_deleted: false,
    })
    .select("id, display_name, message, relationship, is_visible, created_at, updated_at, is_deleted")
    .single();

  if (error) {
    throw new Error(`Failed to save your wish: ${error.message}`);
  }

  return normalizeWishRow(data as Wish);
}