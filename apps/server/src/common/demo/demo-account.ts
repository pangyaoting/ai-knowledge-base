/**
 * 演示账号（审核 / 面试官体验账号）统一配置与安全保护。
 *
 * - 识别方式：环境变量 `DEMO_ACCOUNT_EMAILS`（逗号分隔），默认内置当前演示账号，
 *   这样服务器不改 `.env` 也能生效；若显式设为空字符串则禁用演示登录。
 * - 用途一：`POST /auth/demo-login` 一键登录白名单 —— 前端不再保存/展示密码，
 *   点击"一键体验"由服务端直接为该账号签发 token。
 * - 用途二：锁定账号安全操作（注销账号、修改密码、忘记密码重置、更换邮箱），
 *   防止访客把演示账号删掉或改掉密码（该账号同时是主人的主账号）。
 */
export const DEFAULT_DEMO_ACCOUNT_EMAILS = '1701132825@qq.com';

export function getDemoAccountEmails(): string[] {
  const raw = process.env.DEMO_ACCOUNT_EMAILS ?? DEFAULT_DEMO_ACCOUNT_EMAILS;
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isDemoAccountEmail(email?: string | null): boolean {
  if (!email) return false;
  return getDemoAccountEmails().includes(email.toLowerCase());
}
