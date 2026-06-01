import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let payload: {
    submission_id?: string;
    template_id?: string;
    file_url?: string;
  };

  try {
    payload = await req.json();
  } catch (_error) {
    return jsonResponse({ error: "Invalid JSON payload." }, 400);
  }

  const { submission_id, template_id, file_url } = payload ?? {};

  if (!submission_id || !template_id || !file_url) {
    return jsonResponse(
      { error: "Missing required parameters: submission_id, template_id, file_url." },
      400,
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const dspyServiceUrl = Deno.env.get("DSPY_SERVICE_URL");
  const dspyServiceApiKey = Deno.env.get("DSPY_SERVICE_API_KEY");
  const confidenceThresholdRaw = Deno.env.get("DSPY_CONFIDENCE_THRESHOLD");
  const confidenceThreshold = confidenceThresholdRaw
    ? Number(confidenceThresholdRaw)
    : 0.7;

  if (!supabaseUrl || !supabaseServiceKey || !dspyServiceUrl) {
    return jsonResponse(
      { error: "Missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or DSPY_SERVICE_URL." },
      500,
    );
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });

  const { data: template, error: templateError } = await supabase
    .from("form_templates")
    .select("id, template_name, extraction_schema, extraction_prompt")
    .eq("id", template_id)
    .maybeSingle();

  if (templateError || !template) {
    const { error: updateError } = await supabase
      .from("form_submissions")
      .update({
        submission_status: "failed",
        extraction_status: "failed",
        processing_errors: [
          {
            message: templateError?.message || "Template not found.",
            source: "edge",
          },
        ],
      })
      .eq("id", submission_id);

    return jsonResponse(
      {
        error: templateError?.message || "Template not found.",
        update_error: updateError?.message,
      },
      404,
    );
  }

  const dspyEndpoint = `${dspyServiceUrl.replace(/\/+$/, "")}/api/extract-form-data`;
  const dspyResponse = await fetch(dspyEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(dspyServiceApiKey ? { Authorization: `Bearer ${dspyServiceApiKey}` } : {}),
    },
    body: JSON.stringify({
      submission_id,
      template_id,
      template_name: template.template_name,
      extraction_schema: template.extraction_schema,
      extraction_prompt: template.extraction_prompt,
      file_url,
    }),
  });

  if (!dspyResponse.ok) {
    const detail = await dspyResponse.text();
    const { error: updateError } = await supabase
      .from("form_submissions")
      .update({
        submission_status: "failed",
        extraction_status: "failed",
        processing_errors: [
          {
            message: `DSPy service error: ${dspyResponse.status} ${detail}`.slice(0, 1000),
            source: "dspy",
          },
        ],
      })
      .eq("id", submission_id);

    return jsonResponse(
      { error: "DSPy service error.", detail, update_error: updateError?.message },
      502,
    );
  }

  const result = await dspyResponse.json();
  const extractedData = result?.extracted_data ?? {};
  const errors = Array.isArray(result?.errors) ? result.errors : [];
  const confidence = Number.isFinite(Number(result?.confidence))
    ? Number(result.confidence)
    : 0;

  const needsReview = errors.length > 0 || confidence < confidenceThreshold;
  const submissionStatus = result?.success === false
    ? "failed"
    : needsReview
    ? "needs_review"
    : "extracted";

  const extractionStatus = result?.success === false ? "failed" : "complete";

  const { error: updateError } = await supabase
    .from("form_submissions")
    .update({
      submission_status: submissionStatus,
      extraction_status: extractionStatus,
      extracted_data: extractedData,
      extraction_confidence: confidence,
      processing_errors: errors.length
        ? errors.map((message) => ({ message, source: "dspy" }))
        : null,
    })
    .eq("id", submission_id);

  if (updateError) {
    return jsonResponse(
      { error: "Failed to update form submission.", detail: updateError.message },
      500,
    );
  }

  return jsonResponse({
    success: result?.success !== false,
    submission_id,
    template_id,
    extracted_data: extractedData,
    confidence,
    errors,
  });
});
