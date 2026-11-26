# pi-command-timeout

给 [pi](https://pi.dev) 的 `bash` / `powershell` 工具调用兜底一个默认超时。

pi 的内置 bash 工具**默认没有超时**：模型不传 `timeout` 时，一条卡住的命令（等输入、连不上网、读 fifo……）
会把整轮对话无限期挂住。这个扩展在 `tool_call` 阶段检查参数，缺省就补上默认值。

## 安装

```bash
pi install npm:pi-command-timeout
```

或临时试用（不写入 settings）：

```bash
pi -e npm:pi-command-timeout
```

安装后重启 pi 或 `/reload` 生效。

## 行为

| 模型传的 timeout | 实际执行 |
|---|---|
| 未传 / `null` / `0` / 负数 | 用默认值（默认 120 秒） |
| 正数 | 原样使用，不覆盖 |

只作用于 `bash` 与 `powershell` 两个内置工具，其他工具不受影响。

## 配置

| 环境变量 | 作用 |
|---|---|
| `PI_COMMAND_TIMEOUT_SEC=300` | 改默认超时（秒），必须是正数 |
| `PI_COMMAND_TIMEOUT=off` | 关闭本扩展（恢复 pi 的“无默认超时”），也接受 `0` / `false` / `disabled` |

```bash
PI_COMMAND_TIMEOUT_SEC=600 pi   # 这一轮默认 10 分钟
```

超时发生后 pi 会返回 `Command timed out after N seconds`，模型能看到并按需重试或拆分命令。

## 注意

- 默认值不设上限，但**不要**用它替代合理的命令拆分：单条命令跑几十分钟仍然应该显式传 `timeout`。
- 长时间构建/测试请自己显式传 `timeout`，或临时把 `PI_COMMAND_TIMEOUT_SEC` 调大。

## 开发

```bash
git clone https://github.com/suveng/pi-command-timeout.git
cd pi-command-timeout
pi -e ./            # 以本地包方式加载
```

源码只有 `extensions/command-timeout.ts` 一个文件，pi 直接加载 TypeScript，无需编译。

## 发布

发布走 **GitHub Actions + npm OIDC trusted publishing**：仓库里没有任何 `NPM_TOKEN`，
本地也不留凭据（`npm logout` 过）。每次发布会自动签名 SLSA provenance。

```bash
# 1) 改版本 + 提交
npm version patch --no-git-tag-version
git commit -am "release: v0.1.2"
# 2) 打 tag 推送即触发 .github/workflows/publish.yml
git tag v0.1.2 && git push origin main --follow-tags
```

### 首次发布（一次性，已完成，留作参考）

npm 只给**已存在**的包配 trusted publisher，但新名字第一次 `npm publish` 会先建一个
`0.0.0-stage` 临时占位版本（Temporary Holding Version），名字就此归你。所以顺序是：

```bash
# ① 本地占名（安全密钥账号要加 --auth-type=web，且必须跑在 TTY 上，否则只会拿到 EOTP）
npm publish --auth-type=web --registry=https://registry.npmjs.org --access public
# ② 绑定 OIDC（npm >= 11.15）
npm trust github pi-command-timeout --file publish.yml \
  --repository suveng/pi-command-timeout --allow-publish --yes \
  --registry=https://registry.npmjs.org
# ③ 之后全部交给 CI（本包 0.1.1 就是这么发的）
```

### 装到 pi

```bash
pi install npm:pi-command-timeout@0.1.1
```

> 注意：如果本机 `~/.npmrc` 把 registry 指到了镜像（如 `registry.npmmirror.com`），新包的
> `latest` 可能还停在 `0.0.0-stage` 占位包（里面没有扩展），装出来是空包。此时显式拉具体版本：
> `npm i pi-command-timeout@<ver> --prefix ~/.pi/agent/npm --registry=https://registry.npmjs.org --prefer-online`

## License

MIT
