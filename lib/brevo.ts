/**
 * Brevo (Sendinblue) transactional email helper.
 *
 * Used to email the deliverable link to paying customers so the purchase is
 * never lost when the browser is closed.
 *
 * Env-tolerant by design: if BREVO_API_KEY is missing we log a warning and
 * return false — callers (webhooks) must never crash because of email.
 */

export interface SendDeliverableEmailParams {
  /** Customer email address */
  to: string;
  /** Human-readable product name, e.g. "Carta de Cobrança" */
  productName: string;
  /** Direct link to the deliverable (valid forever) */
  link: string;
  /** Optional subject override (default: PT-BR "Seu documento está pronto") */
  subject?: string;
  /** Optional htmlContent override (default: branded PT-BR email) */
  htmlContent?: string;
}

const DEFAULT_SUBJECT = "Seu documento está pronto — ResolveKit";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function defaultHtmlContent(productName: string, link: string): string {
  const name = escapeHtml(productName);
  const href = escapeHtml(link);
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#0f172a;">
    <h2 style="margin:0 0 16px;">Seu documento está pronto! ✅</h2>
    <p>Olá! O seu <strong>${name}</strong> foi gerado com sucesso após a confirmação do pagamento.</p>
    <p style="margin:24px 0;">
      <a href="${href}" style="background:#0f172a;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">Acessar meu documento</a>
    </p>
    <p style="font-size:14px;color:#64748b;">
      Este link permanece válido para sempre — você pode acessar o documento a qualquer momento,
      mesmo depois de fechar o navegador.
    </p>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
    <p style="font-size:12px;color:#94a3b8;">ResolveKit — Gerado automaticamente. Não responda a este e-mail.</p>
  </div>
  `;
}

/**
 * Normalizes a raw env value: trims whitespace and strips surrounding quotes
 * (Vercel dashboards often store placeholder values like `""`).
 * Returns the usable value or null when effectively empty.
 */
function normalizeEnvValue(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^["']|["']$/g, "");
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Sends the deliverable-link email via Brevo.
 *
 * Never throws: missing key → warn + return false; any API/network error →
 * log + return false.
 */
export async function sendDeliverableEmail({
  to,
  productName,
  link,
  subject,
  htmlContent,
}: SendDeliverableEmailParams): Promise<boolean> {
  // Treat `""` / whitespace-only placeholders as unset so a broken env never
  // silently fails delivery with a 401. The warning is loud on purpose:
  // without a real key, paying customers never receive their deliverable link.
  const apiKey = normalizeEnvValue(process.env.BREVO_API_KEY);

  if (!apiKey) {
    console.warn(
      "[brevo] BREVO_API_KEY is not set or empty (got " +
        JSON.stringify(process.env.BREVO_API_KEY) +
        ") — skipping deliverable email " +
        `(to=${to} product=${productName}). ` +
        "Set a valid Brevo key in Vercel env or customers never receive their documents."
    );
    return false;
  }

  const senderEmail =
    normalizeEnvValue(process.env.BREVO_SENDER_EMAIL) ?? "noreply@resolvekit.com.br";
  const senderName =
    normalizeEnvValue(process.env.BREVO_SENDER_NAME) ?? "ResolveKit";

  const payload = {
    sender: { email: senderEmail, name: senderName },
    to: [{ email: to }],
    subject: subject ?? DEFAULT_SUBJECT,
    htmlContent: htmlContent ?? defaultHtmlContent(productName, link),
  };

  try {
    const res = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error(
        `[brevo] send failed status=${res.status} to=${to} product=${productName} body=${errText}`
      );
      return false;
    }

    return true;
  } catch (err) {
    console.error("[brevo] sendDeliverableEmail error", err);
    return false;
  }
}
