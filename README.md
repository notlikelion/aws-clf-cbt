# AWS CLF-C02 학습형 CBT

AWS Certified Cloud Practitioner 시험을 준비하는 초보자를 위한 React SPA 문제 풀이 서비스입니다.

## 주요 기능
- CLF-C02 4개 도메인별 문제 풀이 및 랜덤 모의 학습
- 단일 선택 / 복수 응답 문제 유형
- 정답 확인 후 상세 해설과 AWS 인프라 기초 개념 제공
- 브라우저 localStorage 기반 풀이 기록 및 오답 노트
- 문제 북마크, 오답만 다시 풀기, 누적 정답률
- GitHub Actions를 통한 GitHub Pages 자동 배포

## 기술 스택
- React 18 + TypeScript + Vite
- Tailwind CSS, Lucide React, Pretendard
- GitHub Actions + GitHub Pages

## 로컬 실행
```bash
npm install
npm run dev
npm run build
```

## 문제 추가 방법
문제 데이터는 `src/data/questions.ts` 한 곳에서 관리합니다. 새 문제 객체를 배열에 추가하면 UI에 자동 반영됩니다.

```ts
{
  id: 'TEC-NEW-001',
  domain: 'technology', // cloud | security | technology | billing
  type: 'single',       // single | multiple
  prompt: '문제 내용',
  options: [{ id: 'a', text: '보기 A' }, { id: 'b', text: '보기 B' }, { id: 'c', text: '보기 C' }, { id: 'd', text: '보기 D' }],
  answer: ['b'],        // 복수 정답이면 ['a', 'c']
  explanation: '정답인 이유',
  concept: '초보자도 이해할 수 있는 배경 개념'
}
```

문제 ID는 기존 문제와 중복되지 않도록 하세요. 복수 응답 문제는 최소 5개 보기를 권장합니다. 기존 풀이 기록은 ID를 기준으로 연결됩니다.

## 데이터 저장 및 개인정보
풀이 기록과 북마크는 현재 브라우저의 localStorage에 저장됩니다. 서버로 전송되지 않으며 다른 브라우저·기기와 동기화되지 않습니다. 브라우저 데이터 삭제 시 기록도 사라집니다.

## GitHub Pages
`main` 브랜치에 push하면 `.github/workflows/deploy.yml`이 빌드 및 배포합니다. 최초 배포 전 저장소 Settings → Pages → Build and deployment에서 Source를 **GitHub Actions**로 설정하세요.

## 시험 범위
공식 AWS CLF-C02 시험 가이드의 네 가지 도메인과 가중치를 기준으로 구성했습니다. 수록 문제는 학습을 위해 직접 작성한 연습 문제이며 실제 AWS 시험 문항을 복제한 것이 아닙니다.

- [AWS CLF-C02 공식 시험 가이드](https://docs.aws.amazon.com/ko_kr/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html)
- [AWS Cloud Practitioner 자격증](https://aws.amazon.com/certification/certified-cloud-practitioner/)
