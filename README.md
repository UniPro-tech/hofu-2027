# hofu

UniProjectの抱負サイト

## 認証

UniQUE（OIDC）ログインには Better Auth を使用します。

必要な環境変数:

- `DATABASE_URL`
- `BETTER_AUTH_SECRET`（32文字以上のランダムな文字列）
- `BETTER_AUTH_URL`（例: `https://example.com`）
- `UNIQUE_CLIENT_ID`
- `UNIQUE_CLIENT_SECRET`

UniQUE 側には、リダイレクトURIとして `${BETTER_AUTH_URL}/api/auth/callback/unique` を登録してください。
