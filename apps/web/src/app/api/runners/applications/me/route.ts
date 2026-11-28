import { NextResponse } from "next/server";

import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NO_STORE_HEADERS } from "@/server/http/no-store";

const vehicleTypes = new Set(["WALKER", "BICYCLE", "MOTORCYCLE", "CAR"]);
const standardServices = new Set([
  "FOOD",
  "GROCERIES",
  "SEND_PACKAGE",
  "CUSTOM_ERRAND",
]);

function error(code: string, message: string, status: number) {
  return NextResponse.json(
    { error: { code, message } },
    { status, headers: NO_STORE_HEADERS },
  );
}

async function authenticatedClient() {
  const supabase = await createSupabaseServerClient();
  const { data, error: authError } = await supabase.auth.getUser();
  return { supabase, user: authError ? null : data.user };
}

export async function GET() {
  if (!getSupabasePublicConfig())
    return error(
      "SUPABASE_NOT_CONFIGURED",
      "Runner onboarding is not configured.",
      503,
    );
  const { supabase, user } = await authenticatedClient();
  if (!user)
    return error("UNAUTHENTICATED", "Authentication is required.", 401);

  const { data, error: readError } = await supabase
    .from("runner_applications")
    .select(
      "id, campus_id, vehicle_type, standard_services, gas_interest, safety_acknowledged, status, review_reason, created_at, updated_at",
    )
    .eq("applicant_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (readError)
    return error(
      "RUNNER_APPLICATION_UNAVAILABLE",
      "Runner application cannot be read.",
      503,
    );
  return NextResponse.json(data ?? null, { headers: NO_STORE_HEADERS });
}

export async function POST(request: Request) {
  if (!getSupabasePublicConfig())
    return error(
      "SUPABASE_NOT_CONFIGURED",
      "Runner onboarding is not configured.",
      503,
    );
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (
    !body ||
    typeof body.campusId !== "string" ||
    typeof body.vehicleType !== "string" ||
    !vehicleTypes.has(body.vehicleType) ||
    !Array.isArray(body.standardServices) ||
    body.standardServices.length === 0 ||
    !body.standardServices.every(
      (service) => typeof service === "string" && standardServices.has(service),
    ) ||
    typeof body.gasInterest !== "boolean" ||
    typeof body.safetyAcknowledged !== "boolean"
  ) {
    return error(
      "INVALID_RUNNER_APPLICATION",
      "Complete valid runner application details are required.",
      400,
    );
  }
  const { supabase, user } = await authenticatedClient();
  if (!user)
    return error("UNAUTHENTICATED", "Authentication is required.", 401);

  const { data: applicationId, error: submitError } = await supabase.rpc(
    "submit_runner_application",
    {
      p_campus_id: body.campusId,
      p_vehicle_type: body.vehicleType,
      p_standard_services: body.standardServices,
      p_gas_interest: body.gasInterest,
      p_safety_acknowledged: body.safetyAcknowledged,
    },
  );
  if (submitError || !applicationId)
    return error(
      "RUNNER_APPLICATION_REJECTED",
      "Runner application could not be submitted.",
      409,
    );
  return NextResponse.json(
    {
      id: applicationId,
      status: "PENDING",
      notice:
        "Application submitted for review. This does not activate dispatch, location tracking, earnings, or payouts.",
    },
    { status: 201, headers: NO_STORE_HEADERS },
  );
}
