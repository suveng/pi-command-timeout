# Changelog

## 0.1.1 - 2026-11-26

- 首个通过 GitHub Actions OIDC + provenance 发布的版本（0.1.0 只以 staged 形式存在过）。
- 工作流改用 `actions/setup-node@v6`（v4 不认 `package-manager-cache`）。

## 0.1.0 - 2026-11-26

- 首个版本：`bash` / `powershell` 工具调用缺少 `timeout` 时补默认值（120 秒）。
- `PI_COMMAND_TIMEOUT_SEC` 改默认值，`PI_COMMAND_TIMEOUT=off` 关闭。
