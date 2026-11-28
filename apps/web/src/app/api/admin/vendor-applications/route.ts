import { NextResponse } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";
export async function GET() {
 if(!getSupabasePublicConfig()) return NextResponse.json({error:{code:"SUPABASE_NOT_CONFIGURED",message:"Vendor review is not configured."}},{status:503,headers:NO_STORE_HEADERS});
 const supabase=await createSupabaseServerClient(); const {data,error}=await supabase.auth.getUser(); if(error||!data.user)return NextResponse.json({error:{code:"UNAUTHENTICATED",message:"Authentication is required."}},{status:401,headers:NO_STORE_HEADERS});
 const {data:profile}=await supabase.from("profiles").select("roles").eq("id",data.user.id).maybeSingle(); if(!profile?.roles.includes("SUPER_ADMIN"))return NextResponse.json({error:{code:"FORBIDDEN",message:"Administrator access is required."}},{status:403,headers:NO_STORE_HEADERS});
 const {data:applications,error:readError}=await supabase.from("vendor_applications").select("id, business_name, category, address_text, contact_phone, description, status, review_reason, created_at").order("created_at",{ascending:false}); if(readError)return NextResponse.json({error:{code:"APPLICATIONS_UNAVAILABLE",message:"Applications cannot be read."}},{status:503,headers:NO_STORE_HEADERS});
 return NextResponse.json(applications,{headers:NO_STORE_HEADERS});
}
