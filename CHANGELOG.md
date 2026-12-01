# @escaperoomengs/ununique-design-system-web

## 1.3.0

### Minor Changes

- 6ae36b8: 검색형 Combobox, Switch, 반응형 목록 도구줄과 표, 접근 가능한 Status, 소비자용 CSS 토큰을 제공합니다. Dropdown의 옵션 변경과 닫기 동작, Radio·Checkbox의 폼 값, Pagination의 중복 페이지 요청을 보완합니다.
- fe5309c: Dialog가 좁은 화면에 맞춰 줄어들고 `children`으로 구조화된 본문을 받습니다. Red와 Orange 브랜드 버튼의 텍스트 대비를 높이고, ESM·CommonJS 및 CSS 진입점의 TypeScript 선언을 보완했습니다.

## 1.2.0

### Minor Changes

- 78dfe2b: Add a `fullWidth` prop to TextField and Dropdown so their wrappers can fill responsive form rows without consumer DOM selectors.

### Patch Changes

- f0809b9: Restore the single dark focus border for TextField and Dropdown.

## 1.1.1

### Patch Changes

- 01ea4d2: Reset the native TextField input border in the published stylesheet so browser default borders do not overlap the design-system focus treatment.

## 1.1.0

### Minor Changes

- 6bca4cc: Add the typed ThemeProvider and complete semantic hover, active, focus, keyboard, and ARIA behavior across public interactive components.

## 1.0.0

### Major Changes

- CRA와 styled-components 의존성을 Vite, Tailwind CSS v4 기반의 라이브러리 빌드로 전환했습니다. ESM/CJS 엔트리, 타입 선언, CSS 토큰 엔트리와 React peer dependency를 제공합니다.
