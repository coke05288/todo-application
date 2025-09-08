# 다이얼 투두 앱 (Dial Todo App)

모던하고 미니멀한 디자인의 다이얼 형태 투두 애플리케이션입니다.
최대 5개의 할 일만 표시하여 집중력을 높이고, 아름다운 morphing 애니메이션과 함께 직관적인 UX를 제공합니다.

## 기술 스택

- React 18 + TypeScript
- Tailwind CSS
- Framer Motion (애니메이션)
- Supabase (인증 및 데이터베이스)
- React Router DOM

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. Supabase 설정

1. [Supabase](https://supabase.com)에서 새 프로젝트 생성
2. `.env.example`을 복사하여 `.env` 파일 생성
3. Supabase 프로젝트 설정에서 URL과 anon key 복사하여 환경변수 설정

```bash
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. 데이터베이스 설정

Supabase SQL 에디터에서 `supabase-schema.sql` 파일의 내용을 실행하여 데이터베이스 스키마를 설정합니다.

### 4. 애플리케이션 실행

```bash
npm start
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 애플리케이션을 확인합니다.

## 주요 기능

### 인증 시스템
- 이메일 인증을 통한 회원가입
- 로그인/로그아웃 기능
- 프로필 관리 (닉네임, 프로필 이미지)
- 카카오 로그인 지원 (준비중)

### 투두 관리
- 최대 5개 투두 제한으로 집중력 향상
- 태그 시스템 (#태그명 형식)
- 완료 상태 토글
- Floating 입력 시스템 (morphing 애니메이션)

### 디자인 특징
- 모던하고 미니멀한 UI
- 부드러운 애니메이션 (Framer Motion)
- 반응형 디자인
- 다크/라이트 테마 대응 준비

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
