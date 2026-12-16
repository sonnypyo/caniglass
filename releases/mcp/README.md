# Reproduce the published MCP checks

This directory tests the **released** Can I Glass? 2.0.1 server independently of the working tree. The package lock pins the public tarballs and their dependency graph. The [workflow](../../.github/workflows/rehearse.yml) runs only on the owner's main branch when this release fixture changes or a maintainer starts it manually.

Run from this directory with Node.js 22+ and npm. No model, headset or credentials are required.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test --silent
npm run evidence --silent
```

The first command installs [MCP Inspector Kit 0.1.1](https://github.com/sonnypyo/mcp-inspector-kit/releases/tag/v0.1.1) and the published server. The two test commands start that local stdio server.

- The [shared suite](https://github.com/sonnypyo/mcp-inspector-kit/blob/v0.1.1/examples/caniglass.json) checks the catalog, a display and microphone shortlist, duplicate requirements and a zero result limit.
- [Evidence and recovery](evidence.json) preserves the distinction between missing documentation and hardware evidence. It also checks that an unexpected input field is rejected and a subsequent comparison works in the same session.

These cases describe one data snapshot. A passing result does not establish that real hardware supports the requested features. When updating the snapshot, review both release assets, the changed facts and expected values before updating the lockfile. Use the root test suite for the current source checkout.

## 한국어

이 디렉터리에서 위의 세 명령을 실행하면 공개된 2.0.1 서버에 직접 연결합니다. 네 가지 기본 검사와 근거·오류 처리 세 가지를 확인합니다. 현재 개발 소스의 검사는 저장소 루트에서 별도로 실행하세요. 실기기 동작이나 외부 도입을 증명하는 검사는 아닙니다.
