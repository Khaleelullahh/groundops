import type { EmailMessage } from "./mailer";

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

function layout(heading: string, body: string, action: { label: string; url: string }) {
  return `<!doctype html><html><body style="font-family:Inter,Arial,sans-serif;background:#f8fafc;padding:32px;color:#101828">
<div style="max-width:480px;margin:auto;background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:32px">
<p style="font-weight:600;color:#3867f5;letter-spacing:.08em;text-transform:uppercase;font-size:12px">GroundOps</p>
<h1 style="font-size:20px">${escapeHtml(heading)}</h1>
<p style="color:#475467;line-height:1.5">${body}</p>
<p><a href="${escapeHtml(action.url)}" style="display:inline-block;background:#3867f5;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">${escapeHtml(action.label)}</a></p>
<p style="color:#667085;font-size:12px;word-break:break-all">${escapeHtml(action.url)}</p>
</div></body></html>`;
}

export function verifyEmailMessage(to: { name: string; email: string }, url: string): EmailMessage {
  return {
    to: to.email,
    subject: "Verify your GroundOps email",
    text: `Hi ${to.name},\n\nConfirm your email address to finish setting up GroundOps:\n${url}\n`,
    html: layout(
      "Verify your email",
      `Hi ${escapeHtml(to.name)}, confirm your email address to finish setting up GroundOps.`,
      { label: "Verify email", url },
    ),
  };
}

export function resetPasswordMessage(to: { name: string; email: string }, url: string): EmailMessage {
  return {
    to: to.email,
    subject: "Reset your GroundOps password",
    text: `Hi ${to.name},\n\nReset your password using this link:\n${url}\n\nIf you didn't request this, ignore this email.\n`,
    html: layout(
      "Reset your password",
      `Hi ${escapeHtml(to.name)}, use the button below to choose a new password. If you didn't request this, ignore this email.`,
      { label: "Reset password", url },
    ),
  };
}

export function invitationMessage(input: {
  to: string;
  organizationName: string;
  inviterName: string;
  roleName: string;
  url: string;
}): EmailMessage {
  const { to, organizationName, inviterName, roleName, url } = input;
  return {
    to,
    subject: `You're invited to ${organizationName} on GroundOps`,
    text: `${inviterName} invited you to join ${organizationName} as ${roleName}.\n\nAccept the invitation (expires in 7 days):\n${url}\n`,
    html: layout(
      `Join ${organizationName}`,
      `${escapeHtml(inviterName)} invited you to join <strong>${escapeHtml(organizationName)}</strong> as ${escapeHtml(roleName)}. The invitation expires in 7 days.`,
      { label: "Accept invitation", url },
    ),
  };
}
