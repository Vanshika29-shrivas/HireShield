"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { RoleIllustration } from "@/components/RoleIllustrations";
import { UserRole } from "@/lib/types";

interface SplitAuthFormProps {
  role: UserRole;
  mode: "login" | "register";
}

const TRUST_BULLETS = [
  "Fingerprint matched to company records",
  "Reused and forged letters flagged",
  "Pay shared only after consent",
];

const ROLE_COPY: Record<
  UserRole,
  {
    name: string;
    verdictClass: string;
    login: { heading: string; desc: string; bullets: string[] };
    register?: { heading: string; desc: string; bullets?: string[]; steps?: string[] };
  }
> = {
  candidate: {
    name: "Candidate",
    verdictClass: "hs-v-ok",
    login: {
      heading: "Welcome back.",
      desc: "Track your offers, see any warnings and decide who can see your pay.",
      bullets: TRUST_BULLETS,
    },
    register: {
      heading: "Create your candidate profile.",
      desc: "Upload offers, follow their verification and report fraud with evidence.",
      bullets: TRUST_BULLETS,
    },
  },
  hr: {
    name: "HR professional",
    verdictClass: "hs-v-warn",
    login: {
      heading: "Verify offers for your company.",
      desc: "Sign in with your official work email to upload originals and check candidate letters.",
      bullets: TRUST_BULLETS,
    },
    register: {
      heading: "Join your company on HireShield.",
      desc: "You need the passkey your company received after approval.",
      steps: [
        "Enter your company passkey",
        "Your company authorises your account",
        "Upload originals and verify offers",
      ],
    },
  },
  company: {
    name: "Company",
    verdictClass: "hs-v-bad",
    login: {
      heading: "Manage your company record.",
      desc: "Oversee your HR team, offer records and fraud alerts.",
      bullets: TRUST_BULLETS,
    },
    register: {
      heading: "Put your company on the record.",
      desc: "Admins check your documents before any HR staff can join.",
      steps: [
        "Submit company details and documents",
        "An admin reviews your application",
        "You receive a private company passkey",
      ],
    },
  },
  admin: {
    name: "Administrator",
    verdictClass: "hs-v-bad",
    login: {
      heading: "Keep the platform honest.",
      desc: "Approve companies, investigate fraud reports and decide appeals.",
      bullets: [
        "Role checked on every sign-in",
        "Every decision recorded in the audit log",
        "Evidence required for each blacklist entry",
      ],
    },
  },
};

const CONSENT_TEXT: Record<Exclude<UserRole, "admin">, string> = {
  candidate:
    "I agree to the terms and understand my pay is shared only with my consent.",
  hr: "I confirm I am authorised to act for this company.",
  company: "I confirm the details and documents are genuine.",
};

export function SplitAuthForm({ role, mode }: SplitAuthFormProps) {
  const isRegister = mode === "register" && role !== "admin";
  const copy = ROLE_COPY[role];
  const panel = isRegister && copy.register ? copy.register : copy.login;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [passkey, setPasskey] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [authCode, setAuthCode] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "info";
    text: string;
  } | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!email.trim() || !password.trim()) {
      setFeedback({
        type: "error",
        text: "Please enter both your email address and personal password.",
      });
      return;
    }

    if (role === "admin" && !authCode.trim()) {
      setFeedback({
        type: "error",
        text: "Administrator sign-in requires your 6-digit authenticator code.",
      });
      return;
    }

    if (isRegister) {
      if (!fullName.trim()) {
        setFeedback({ type: "error", text: "Please enter your full name." });
        return;
      }
      if (password !== confirmPassword) {
        setFeedback({
          type: "error",
          text: "Password and confirmation password do not match.",
        });
        return;
      }
      if (role === "hr" && !passkey.trim()) {
        setFeedback({
          type: "error",
          text: "Enter the private passkey issued to your approved company.",
        });
        return;
      }
      if (role === "company" && (!companyName.trim() || !regNumber.trim())) {
        setFeedback({
          type: "error",
          text: "Enter your legal company name and registration number.",
        });
        return;
      }
      if (!agreed) {
        setFeedback({
          type: "error",
          text: "Please confirm the declaration checkbox before submitting.",
        });
        return;
      }
    }

    setFeedback({
      type: "info",
      text: isRegister
        ? role === "company"
          ? "Company registration form validated. Backend submission and Admin review will connect via Supabase in the next phase."
          : role === "hr"
          ? "HR registration form validated. Company passkey verification and employer approval will connect via Supabase in the next phase."
          : "Candidate registration form validated. Account creation will connect via Supabase Authentication in the next phase."
        : "Sign-in form validated. Live role-based authentication will connect via Supabase in the next phase (no simulated sign-in bypass is active).",
    });
  };

  return (
    <div className="hs-auth">
      {/* Left Navy Authority Column */}
      <div className="hs-auth-l">
        <RoleIllustration role={role} />
        <div>
          <h2>{panel.heading}</h2>
          <p className="mt-2.5">{panel.desc}</p>
        </div>

        {"steps" in panel && panel.steps ? (
          <ol className="hs-stp">
            {panel.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        ) : (
          <div className="hs-mini">
            {panel.bullets?.map((b) => (
              <div key={b} className="hs-check">
                <span className="hs-dot ok">✓</span>
                <span>{b}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Form Column */}
      <div className="hs-auth-r">
        <div className="hs-ph mb-[18px]">
          <h2>{isRegister ? "Create your account" : "Sign in"}</h2>
          <span className={`hs-verdict ${copy.verdictClass}`}>{copy.name}</span>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {feedback && (
            <div
              role="alert"
              className={`p-3.5 rounded-[6px] border text-[15px] mb-4 ${
                feedback.type === "error"
                  ? "bg-[#FBEAEA] border-[#EFC0C3] text-[#B3262E]"
                  : "bg-[#F4F7F5] border-[#3E5F8A] text-[#1B2B4A]"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {!isRegister ? (
            <div className="hs-two one">
              <div>
                <label htmlFor="auth-email" className="hs-field-label">
                  {role === "candidate" ? "Email" : "Official email"}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className="hs-input"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="hs-field-label">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  className="hs-input"
                  placeholder="Enter your personal password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {role === "admin" && (
                <div>
                  <label htmlFor="auth-totp" className="hs-field-label">
                    Authenticator code
                  </label>
                  <input
                    id="auth-totp"
                    type="text"
                    inputMode="numeric"
                    className="hs-input"
                    placeholder="6-digit code"
                    value={authCode}
                    onChange={(e) => setAuthCode(e.target.value)}
                  />
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Candidate Registration Fields */}
              {role === "candidate" && (
                <>
                  <div className="hs-two">
                    <div>
                      <label htmlFor="cand-name" className="hs-field-label">
                        Full name
                      </label>
                      <input
                        id="cand-name"
                        type="text"
                        className="hs-input"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="cand-email" className="hs-field-label">
                        Email
                      </label>
                      <input
                        id="cand-email"
                        type="email"
                        className="hs-input"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="cand-phone" className="hs-field-label">
                        Phone number
                      </label>
                      <input id="cand-phone" type="tel" className="hs-input" />
                    </div>
                    <div>
                      <label htmlFor="cand-city" className="hs-field-label">
                        City
                      </label>
                      <input id="cand-city" type="text" className="hs-input" />
                    </div>
                  </div>
                </>
              )}

              {/* HR Registration Fields */}
              {role === "hr" && (
                <>
                  <h4 className="hs-grp">Your details</h4>
                  <div className="hs-two">
                    <div>
                      <label htmlFor="hr-name" className="hs-field-label">
                        Full name
                      </label>
                      <input
                        id="hr-name"
                        type="text"
                        className="hs-input"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="hr-email" className="hs-field-label">
                        Official work email
                      </label>
                      <input
                        id="hr-email"
                        type="email"
                        className="hs-input"
                        placeholder="name@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="hr-desig" className="hs-field-label">
                        Designation
                      </label>
                      <input
                        id="hr-desig"
                        type="text"
                        className="hs-input"
                        placeholder="HR manager"
                      />
                    </div>
                    <div>
                      <label htmlFor="hr-empid" className="hs-field-label">
                        Employee ID
                      </label>
                      <input id="hr-empid" type="text" className="hs-input" />
                    </div>
                  </div>

                  <h4 className="hs-grp">Company access</h4>
                  <div className="hs-two one">
                    <div>
                      <label htmlFor="hr-passkey" className="hs-field-label">
                        Company passkey
                      </label>
                      <input
                        id="hr-passkey"
                        type="text"
                        className="hs-input font-mono"
                        placeholder="Issued private company passkey"
                        value={passkey}
                        onChange={(e) => setPasskey(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Company Registration Fields */}
              {role === "company" && (
                <>
                  <h4 className="hs-grp">Company details</h4>
                  <div className="hs-two">
                    <div>
                      <label htmlFor="co-name" className="hs-field-label">
                        Company name
                      </label>
                      <input
                        id="co-name"
                        type="text"
                        className="hs-input"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="co-cin" className="hs-field-label">
                        Registration number (CIN / EIN)
                      </label>
                      <input
                        id="co-cin"
                        type="text"
                        className="hs-input"
                        value={regNumber}
                        onChange={(e) => setRegNumber(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="co-email" className="hs-field-label">
                        Official email
                      </label>
                      <input
                        id="co-email"
                        type="email"
                        className="hs-input"
                        placeholder="hr@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="co-web" className="hs-field-label">
                        Website
                      </label>
                      <input
                        id="co-web"
                        type="url"
                        className="hs-input"
                        placeholder="https://"
                      />
                    </div>
                    <div>
                      <label htmlFor="co-ind" className="hs-field-label">
                        Industry
                      </label>
                      <select id="co-ind" className="hs-input">
                        <option>Technology</option>
                        <option>Finance</option>
                        <option>Manufacturing</option>
                        <option>Retail</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="co-size" className="hs-field-label">
                        Company size
                      </label>
                      <select id="co-size" className="hs-input">
                        <option>1 to 50</option>
                        <option>51 to 500</option>
                        <option>501 to 5,000</option>
                        <option>5,000+</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="co-addr" className="hs-field-label">
                        Registered address
                      </label>
                      <textarea id="co-addr" rows={2} className="hs-input" />
                    </div>
                  </div>

                  <h4 className="hs-grp">Authorised signatory</h4>
                  <div className="hs-two">
                    <div>
                      <label htmlFor="sig-name" className="hs-field-label">
                        Full name
                      </label>
                      <input
                        id="sig-name"
                        type="text"
                        className="hs-input"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="sig-desig" className="hs-field-label">
                        Designation
                      </label>
                      <input id="sig-desig" type="text" className="hs-input" />
                    </div>
                  </div>

                  <h4 className="hs-grp">Verification documents</h4>
                  <div className="hs-two one">
                    <div>
                      <label htmlFor="co-docs" className="hs-field-label">
                        Incorporation certificate, GST / tax certificate and
                        signatory ID
                      </label>
                      <input
                        id="co-docs"
                        type="file"
                        multiple
                        className="hs-input"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Shared Account Passwords */}
              <h4 className="hs-grp">Account</h4>
              <div className="hs-two">
                <div>
                  <label htmlFor="reg-pass" className="hs-field-label">
                    Password
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    className="hs-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="reg-cpass" className="hs-field-label">
                    Confirm password
                  </label>
                  <input
                    id="reg-cpass"
                    type="password"
                    className="hs-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 mt-5 text-[15px] text-[#1B2B4A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#358A2D]"
                />
                <span>{CONSENT_TEXT[role as Exclude<UserRole, "admin">]}</span>
              </label>
            </>
          )}

          {/* Contextual Governance Note */}
          {isRegister && role === "hr" && (
            <p className="hs-note">
              Your company must authorise your account before you can upload or
              verify offers. Company passkeys are for registration only—never
              regular login.
            </p>
          )}
          {isRegister && role === "company" && (
            <p className="hs-note">
              Your company passkey is issued after a Platform Admin verifies
              your submitted documents.
            </p>
          )}
          {!isRegister && (
            <p className="hs-note">
              {role === "admin"
                ? "Public administrator registration is permanently disabled. Sign in requires an internally provisioned account."
                : "Sign in uses your registered email and personal password—never a company passkey."}
            </p>
          )}

          <div className="mt-6">
            <button type="submit" className="hs-btn">
              {isRegister ? "Create account" : "Sign in"}
            </button>
          </div>
        </form>

        <p className="hs-alt-link">
          {role !== "admin" && (
            <>
              {isRegister ? (
                <>
                  Already registered?{" "}
                  <Link href={`/login/${role}`}>Sign in</Link>
                </>
              ) : (
                <>
                  New here?{" "}
                  <Link href={`/register/${role}`}>Create an account</Link>
                </>
              )}
              {" · "}
            </>
          )}
          <Link href={isRegister ? "/register" : "/login"}>
            Not a {copy.name.toLowerCase()}? Choose another role
          </Link>
        </p>
      </div>
    </div>
  );
}
