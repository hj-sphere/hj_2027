# hj_2027

웹 포트폴리오 2027

https://hj-sphere.github.io/hj_2027/

## 사용 기술

Vue 3, Nuxt 4, Tailwind CSS 4, TypeScript

## 실행하기

Node.js 24 이상이 필요합니다.

```bash
npm install      # 처음 한 번
npm run dev      # 개발 서버 (http://localhost:3000)
```

## 배포

`master`에 push하면 GitHub Actions가 빌드해서 GitHub Pages에 배포합니다.

```bash
npm run generate # push 전에 오류 확인용 (.output/public에 생성)
```

## 내용 고치기

- 작업물 추가: `npm run add`
- 작업물과 소개 수정: `app/data/projects.ts`
- 썸네일: `public/thumbs`

자세한 내용은 [MANUAL.md](./MANUAL.md)를 참고하세요.
