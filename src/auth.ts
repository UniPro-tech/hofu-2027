import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { genericOAuth } from "better-auth/plugins";
import { headers } from "next/headers";
import { prisma } from "@/libs/prisma";

export const auth = betterAuth({
  appName: "hofu",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET ?? process.env.AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  account: {
    encryptOAuthTokens: true,
  },
  plugins: [
    genericOAuth({
      config: [
        {
          providerId: "unique",
          name: "UniQUE",
          clientId:
            process.env.UNIQUE_CLIENT_ID ?? process.env.AUTH_CLIENT_ID ?? "",
          clientSecret:
            process.env.UNIQUE_CLIENT_SECRET ?? process.env.AUTH_CLIENT_SECRET,
          discoveryUrl:
            "https://auth.uniproject.jp/.well-known/openid-configuration",
          requireIdTokenVerification: true,
          pkce: true,
          scopes: ["openid", "profile", "email"],
          overrideUserInfo: true,
          mapProfileToUser: (profile) => ({
            name:
              profile.name || String(profile.preferred_username ?? profile.sub),
            emailVerified:
              typeof profile.email_verified === "boolean"
                ? profile.email_verified
                : undefined,
          }),
        },
      ],
    }),
  ],
});

export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export type Session = typeof auth.$Infer.Session;
