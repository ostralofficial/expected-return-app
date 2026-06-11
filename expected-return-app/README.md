# Expected Return Calculator

네이버 금융 데이터 기반 주식 기대수익률 계산기  
`R = [(1 + ROE) / PBR^(1/5)] − 1`

---

## 📁 파일 구조

```
expected-return-app/
├── vercel.json          # Vercel 라우팅 설정
├── api/
│   └── calculate.js     # 서버리스 API (Anthropic 호출)
└── public/
    └── index.html       # 프론트엔드 (모바일 반응형)
```

---

## 🚀 Vercel 배포 방법 (5분)

### 1단계 — GitHub에 올리기

```bash
# 이 폴더를 GitHub 레포로 만들기
cd expected-return-app
git init
git add .
git commit -m "init"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/expected-return-app.git
git push -u origin main
```

### 2단계 — Vercel 연결

1. [vercel.com](https://vercel.com) 접속 → GitHub 로그인
2. **"Add New Project"** → 방금 만든 레포 선택
3. **"Deploy"** 클릭

### 3단계 — API 키 환경변수 설정

Vercel 대시보드 → 프로젝트 → **Settings → Environment Variables**

| Name | Value |
|------|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` |

추가 후 **Redeploy** 클릭

### 4단계 — 완료!

`https://your-app.vercel.app` 으로 PC/모바일 어디서든 접속 가능

---

## 🔑 Anthropic API 키 발급

[console.anthropic.com](https://console.anthropic.com) → API Keys → Create Key

---

## 📱 모바일 최적화 내용

- `font-size: 16px` 이상 → iOS 자동 줌 방지
- `touch-action: manipulation` → 터치 딜레이 제거  
- `100dvh` → 모바일 주소창 높이 대응
- 결과 표시 시 자동 스크롤
- 반응형 폰트 크기 (`clamp()`)
