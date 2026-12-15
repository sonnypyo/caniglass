# Can I Glass?

**이 스마트 글래스에서 이걸 만들 수 있나?** 제조사 문서 원문을 인용해 답하는 개발자용 자료입니다.

[**로그인 없이 시작하기**](https://sonnypyo.github.io/caniglass/start/ko.html) · [기기 추천](https://sonnypyo.github.io/caniglass/lab/) · [AI 에이전트 연결](https://github.com/sonnypyo/caniglass/blob/main/docs/agents.md) · [시뮬레이터](https://sonnypyo.github.io/caniglass/simulator/) · [설치 파일](https://github.com/sonnypyo/caniglass/releases/tag/v2.0.0) · [라이브 표](https://sonnypyo.github.io/caniglass) · [열린 세부 항목](https://sonnypyo.github.io/caniglass/help-wanted.html) · [English](README.md)

스마트 글래스는 제조사마다 열어 주는 범위가 다르고, 프로젝트를 좌우하는 세부 사항은 문서 깊숙이 있습니다. 스트림 해상도, 원본 해상도 사진이 되는지, 폰 없이 코드가 도는지, 일반 사용자에게 배포할 수 있는지 같은 것들입니다. 블로그 비교 글은 이런 내용을 틀리게 적거나 금방 낡습니다.

이 프로젝트는 기기마다 열두 가지 구체적인 질문에 답합니다. 공식 문서와 공개 SDK 소스에서 근거를 인용하고, 확인하지 못한 항목에는 찾아본 페이지를 남깁니다.

실시간 자막 앱을 만든다면 [기기 추천 화면](https://sonnypyo.github.io/caniglass/lab/)에서 **Live captions**를 선택하세요. 2.0 데이터에서 화면과 마이크를 모두 지원한다고 문서에 명시한 프로필은 3개입니다. 14개는 추가 확인이 필요하고 3개는 요구사항을 충족하지 못합니다. 실기기에서 두 기능이 동시에 작동하는지는 별도 검증이 필요합니다.

### 직접 검증하고 참여하기

[공개 설치 검사](https://github.com/sonnypyo/caniglass/actions/workflows/rehearse.yml)에서 [Release Rehearsal](https://github.com/sonnypyo/release-rehearsal)로 배포 파일을 대조하고, 분리된 npm과 Python 환경에서 같은 추천 결과를 확인합니다. [검사 기록](https://sonnypyo.github.io/release-rehearsal/)과 [고정된 검사 설정](https://github.com/sonnypyo/caniglass/blob/main/releases/rehearsal.json)을 공개합니다.

같은 워크플로에서 [MCP Inspector Kit](https://github.com/sonnypyo/mcp-inspector-kit)로 [배포된 MCP 서버의 응답 7건](https://github.com/sonnypyo/caniglass/blob/main/releases/mcp/README.md)을 확인합니다. 문서에서 확인되지 않은 카메라 기능과 잘못된 입력 뒤 정상 조회도 검사합니다. 별도의 AI 클라이언트 사용량은 [Agent Cost Replay](https://github.com/sonnypyo/agent-cost-replay/blob/main/README.ko.md)로 로컬에서 비교할 수 있습니다. MCP 검사 자체에는 모델 호출이 필요하지 않습니다.

브라우저 앱의 추적 손실과 이전 세션의 지연 콜백은 [XR Session Lab](https://sonnypyo.github.io/xr-session-lab/)에서 재현할 수 있습니다. 실기기가 있으면 [Mentra Live 사진 해상도 측정](https://github.com/sonnypyo/caniglass/issues/1)에, 기기 없이도 [출처 확인과 설치 테스트](CONTRIBUTING.md#focused-first-tasks)에 참여할 수 있습니다.

[새 기기 제안](https://sonnypyo.github.io/caniglass/lab/#contribute) · [실기기 테스트 방법](https://github.com/sonnypyo/caniglass/blob/main/docs/hardware-tests.md)

## 기기 없이 먼저 확인하기

[시뮬레이터](https://sonnypyo.github.io/caniglass/simulator/)에서 메시지를 표시하고, 버튼·고개 움직임을 입력해 JSON으로 저장하거나 재생해 보세요. 실기기 동작과 차이가 있습니다.

[오프라인 ZIP 다운로드](https://github.com/sonnypyo/caniglass/releases/download/v2.0.0/caniglass-offline.zip) · [SHA-256](https://github.com/sonnypyo/caniglass/releases/download/v2.0.0/caniglass-offline.zip.sha256)

압축을 모두 풀고 `index.html`을 열면 됩니다. 비교표와 시뮬레이터는 인터넷 연결, 로그인, 패키지 설치 없이 작동합니다. 출처 원문은 인터넷에 연결해 확인하세요.

터미널에서는 압축을 푼 폴더 안에서 Node.js 20 이상으로 실행하세요. [개발 도구 사용법](https://github.com/sonnypyo/caniglass/blob/main/docs/developer-tools.md)에 SDK와 MCP 번들 예제도 있습니다.

```sh
node sdk/cli.js check --camera --display --microphone
```

<!-- matrix:start -->
| | [Meta Ray-Ban Display](https://sonnypyo.github.io/caniglass/devices/meta-ray-ban-display.html) | [Ray-Ban Meta (Gen 2)](https://sonnypyo.github.io/caniglass/devices/ray-ban-meta-gen-2.html) | [Even G2](https://sonnypyo.github.io/caniglass/devices/even-realities-g2.html) | [Mentra Live](https://sonnypyo.github.io/caniglass/devices/mentra-live.html) | [Brilliant Labs Halo](https://sonnypyo.github.io/caniglass/devices/brilliant-labs-halo.html) |
| --- | :-: | :-: | :-: | :-: | :-: |
| Draw on the display | ✅ | ➖ | ✅ | ➖ | ✅ |
| Display pixels | ℹ️ | ➖ | ℹ️ | ➖ | ℹ️ |
| Live camera frames | ✅ | ✅ | ➖ | ✅ | ❔ |
| High-resolution photo | ✅ | ✅ | ➖ | ✅ | 🟡 |
| Microphone audio | ✅ | ✅ | ✅ | ✅ | ✅ |
| Speaker output | ✅ | ✅ | ➖ | ✅ | ✅ |
| Head motion | ✅ | 🟡 | ✅ | 🟡 | ✅ |
| Touch and buttons | ✅ | 🟡 | ✅ | ✅ | ✅ |
| Runs on the glasses | 🟡 | ❌ | ❌ | ❌ | 🟡 |
| Getting access | 🟡 | 🟡 | ✅ | 🟡 | 🟡 |
| Test without hardware | 🟡 | ✅ | ✅ | 🟡 | 🟡 |
| Ship to users | 🟡 | 🟡 | ✅ | ✅ | ✅ |

| | [Even Realities G1](https://sonnypyo.github.io/caniglass/devices/even-realities-g1.html) | [Mentra Display](https://sonnypyo.github.io/caniglass/devices/mentra-display.html) | [NIMO](https://sonnypyo.github.io/caniglass/devices/nimo.html) | [Oakley Meta HSTN](https://sonnypyo.github.io/caniglass/devices/oakley-meta-hstn.html) | [Oakley Meta Vanguard](https://sonnypyo.github.io/caniglass/devices/oakley-meta-vanguard.html) |
| --- | :-: | :-: | :-: | :-: | :-: |
| Draw on the display | 🟡 | ✅ | ✅ | ❔ | ❔ |
| Display pixels | ℹ️ | ℹ️ | ℹ️ | ❔ | ❔ |
| Live camera frames | ❌ | ❌ | ❌ | 🟡 | 🟡 |
| High-resolution photo | ❌ | ❌ | ❌ | 🟡 | 🟡 |
| Microphone audio | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Speaker output | ❌ | ❌ | ❌ | 🟡 | 🟡 |
| Head motion | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Touch and buttons | ❔ | ❔ | 🟡 | 🟡 | 🟡 |
| Runs on the glasses | ❌ | ❌ | ❌ | ❌ | ❌ |
| Getting access | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Test without hardware | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Ship to users | ✅ | ✅ | ✅ | 🟡 | 🟡 |

| | [Ray-Ban Meta (Gen 1)](https://sonnypyo.github.io/caniglass/devices/ray-ban-meta-gen-1.html) | [Vuzix Z100](https://sonnypyo.github.io/caniglass/devices/vuzix-z100.html) | [XREAL 1S](https://sonnypyo.github.io/caniglass/devices/xreal-1s.html) | [XREAL Air](https://sonnypyo.github.io/caniglass/devices/xreal-air.html) | [XREAL Air 2](https://sonnypyo.github.io/caniglass/devices/xreal-air-2.html) |
| --- | :-: | :-: | :-: | :-: | :-: |
| Draw on the display | ❔ | 🟡 | ✅ | ✅ | ✅ |
| Display pixels | ❔ | ℹ️ | ℹ️ | ℹ️ | ℹ️ |
| Live camera frames | 🟡 | ❌ | 🟡 | ➖ | ➖ |
| High-resolution photo | 🟡 | ❌ | ❔ | ➖ | ➖ |
| Microphone audio | 🟡 | ❌ | 🟡 | 🟡 | 🟡 |
| Speaker output | 🟡 | ❌ | 🟡 | 🟡 | 🟡 |
| Head motion | 🟡 | ❌ | ✅ | ✅ | ✅ |
| Touch and buttons | 🟡 | ❔ | ❔ | ❔ | ❔ |
| Runs on the glasses | ❌ | ❌ | ❌ | ❌ | ❌ |
| Getting access | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Test without hardware | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Ship to users | 🟡 | ✅ | ❔ | ❔ | ❔ |

| | [XREAL Air 2 Pro](https://sonnypyo.github.io/caniglass/devices/xreal-air-2-pro.html) | [XREAL Air 2 Ultra](https://sonnypyo.github.io/caniglass/devices/xreal-air-2-ultra.html) | [XREAL Light](https://sonnypyo.github.io/caniglass/devices/xreal-light.html) | [XREAL One](https://sonnypyo.github.io/caniglass/devices/xreal-one.html) | [XREAL One Pro](https://sonnypyo.github.io/caniglass/devices/xreal-one-pro.html) |
| --- | :-: | :-: | :-: | :-: | :-: |
| Draw on the display | ✅ | ✅ | 🟡 | ✅ | ✅ |
| Display pixels | ℹ️ | ℹ️ | ℹ️ | ℹ️ | ℹ️ |
| Live camera frames | ➖ | 🟡 | ❔ | 🟡 | 🟡 |
| High-resolution photo | ➖ | ❔ | ❔ | ❔ | ❔ |
| Microphone audio | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Speaker output | 🟡 | 🟡 | 🟡 | 🟡 | 🟡 |
| Head motion | ✅ | ✅ | ❔ | ✅ | ✅ |
| Touch and buttons | ❔ | ✅ | ❔ | ❔ | ❔ |
| Runs on the glasses | ❌ | ❌ | ❌ | ❌ | ❌ |
| Getting access | 🟡 | 🟡 | ❔ | 🟡 | 🟡 |
| Test without hardware | 🟡 | 🟡 | ❔ | 🟡 | 🟡 |
| Ship to users | ❔ | ❔ | ❔ | ❔ | ❔ |

455 source excerpts · 455 of 455 quotes matched on source pages on 2026-12-14 · 0 of 240 answers tested on hardware · 54 open details
<!-- matrix:end -->

✅ 됨 · 🟡 일부 · ❌ 안 됨 · ➖ 해당 하드웨어 없음 · ℹ️ 정보 · ❔ 찾아봤지만 문서에 없음 · ⚠️ 제조사 자료끼리 다름

[시뮬레이터](https://sonnypyo.github.io/caniglass/simulator/) · [설치 파일](https://github.com/sonnypyo/caniglass/releases/tag/v2.0.0) · [라이브 표](https://sonnypyo.github.io/caniglass)에서는 칸마다 한 문장 답을 보여 줍니다. 눌러 들어가면 인용문이 나옵니다.

## 언제 쓰나

- **기기를 사거나 플랫폼을 고르기 전에.** 내 앱에 필요한 것을 고르면 되는 기기와 막히는 지점이 나옵니다.
- **코딩 에이전트가 API를 지어낼 때.** [`llms.txt`](https://sonnypyo.github.io/caniglass/llms.txt)를 읽히세요. 인용문과 링크가 들어 있어 에이전트가 근거를 함께 제시할 수 있습니다.

기기를 정한 뒤에는 제조사 문서에서 구현 세부 사항을 확인하세요.

## SDK와 MCP 서버

Node.js 20 이상에서 [v2.0.0 릴리스](https://github.com/sonnypyo/caniglass/releases/tag/v2.0.0)를 설치하세요.
SDK와 서버는 설치한 버전에 포함된 데이터를 읽습니다. 웹 표는 더 최근에 갱신됐을 수 있습니다.

```sh
npm install https://github.com/sonnypyo/caniglass/releases/download/v2.0.0/caniglass-2.0.0.tgz
```

### JavaScript와 TypeScript

```js
import { listDevices, listQuestions, compareDevices, getCapability, getMetadata } from 'caniglass';

console.log(getMetadata(), listDevices(), listQuestions());
console.table(compareDevices(['display_draw', 'camera_frames']));
console.log(getCapability('brilliant-labs-halo', 'camera_frames'));
```

비교할 때는 `need`가 있는 질문 ID를 사용하세요. 필수 기능이 빠지면 `no`, 제약이 있거나 근거가 불충분하면 `partly`, 선택한 기능을 모두 지원한다고 문서에 적혀 있으면 `yes`입니다. 개별 답변에서 인용문, 상충하는 자료와 실기기 증거를 확인하세요. 잘못된 ID, 빈 목록, 중복 항목에는 `RangeError`가 발생합니다.

### MCP 연결

설치 후 MCP 클라이언트에서 아래 경로를 실제 설치 위치의 절대 경로로 바꾸세요. 실행할 때는 API 키나 네트워크 연결이 필요 없습니다.

```json
{
  "mcpServers": {
    "caniglass": {
      "command": "node",
      "args": ["/absolute/path/to/project/node_modules/caniglass/sdk/mcp.js"]
    }
  }
}
```

- `list_catalog`에 `{}`를 보내면 기기와 질문 목록을 받습니다.
- `recommend_devices`로 기기별 근거와 제한을 확인합니다. `plan_glasses_app` 프롬프트로 앱 요구사항을 입력하면 연결한 AI가 검사 계획을 제안합니다.
- `compare_devices`에 `{"requirements":["display_draw","camera_frames"]}`를 보내면 두 기능을 함께 비교합니다.
- `get_capability`에 `{"deviceId":"brilliant-labs-halo","questionId":"camera_frames"}`를 보내면 Halo의 실시간 영상 관련 근거를 받습니다.

네 도구는 읽기 전용이며 출처 확인일과 저작자 표시가 포함된 텍스트와 구조화된 데이터를 반환합니다.
설치된 명령은 `caniglass-mcp`입니다. 저장소에서 직접 실행하려면 `npm ci && npm run build` 후 `node sdk/mcp.js`를 사용하세요.

## 답 하나의 구성

- **`facts`**: 제조사 문장 그대로(25단어 이하)와 링크. 요약은 인용이 말하는 만큼만 씁니다.
- **`inferred`**: 인용을 넘어선 우리의 해석. 사이트에 "인용이 아닌 해석"이라고 표시합니다.
- **`unread`**: 관련 페이지가 있는 것은 알지만 아직 읽지 않은 세부 항목. 추측으로 채우지 않고 열린 항목으로 보여 줍니다.
- **`not_found`**: 찾아봤지만 없었던 것. 찾아본 페이지를 함께 적습니다. 이것도 열린 항목 목록에 나옵니다.
- **`conflicts`**: 제조사 자료끼리 다른 경우. 양쪽을 다 보여 주고 판정하지 않습니다.
- **`tested`**: 실제 기기에서 확인한 기록. 증거 링크가 붙습니다.

## 정확도를 지키는 방법

`npm run check-sources`가 모든 출처 페이지를 다시 받아 대소문자, 구두점, 마크업과 공백을 정리한 뒤 인용문을 찾습니다. 자바스크립트로만 그려지는 페이지는 헤드리스 크롬으로 읽습니다. 두 번 연속 사라진 인용문은 사이트에 표시됩니다.

검사를 통과했다는 것은 제조사 페이지에 그 문장이 아직 있다는 뜻입니다. 기능이 실제로 된다는 증명은 실기기 확인뿐이고, 표에 그런 답이 몇 개인지 적혀 있습니다.

## 기여하기

저장소를 내려받을 필요가 없습니다. 기기 하나가 YAML 파일 하나이고 브라우저에서 고칠 수 있습니다.

1. **열린 세부 항목 닫기.** [목록](https://sonnypyo.github.io/caniglass/help-wanted.html)에서 하나를 골라 근거가 되는 제조사 페이지를 찾고 인용문을 추가합니다.
2. **내 글래스로 확인하기.** [docs/hardware-tests.md](https://github.com/sonnypyo/caniglass/blob/main/docs/hardware-tests.md)의 절차를 따라 하고 증거와 함께 `tested` 항목을 추가합니다. Meta Ray-Ban Display라면 [점검용 웹앱](https://sonnypyo.github.io/caniglass/probe/)이 대부분을 대신 해 줍니다.
3. **기기 추가하기.** [`data/devices/_template.yaml`](https://github.com/sonnypyo/caniglass/blob/main/data/devices/_template.yaml)을 복사합니다. 열두 질문 모두에 인용이 붙은 답이나 찾아본 페이지가 적힌 `not_found`가 있어야 병합됩니다.

자세한 내용은 [CONTRIBUTING.md](CONTRIBUTING.md)에 있습니다.

## 라이선스와 고지

코드는 [MIT](LICENSE), `data/` 아래 데이터는 [CC BY 4.0](LICENSE-DATA.md)입니다. 어떤 글래스 제조사와도 관련이 없습니다. 제품명은 제품을 가리키는 용도로만 씁니다. 인용문은 링크된 제조사 페이지의 짧은 발췌이며 저작권은 원저작자에게 있습니다.
