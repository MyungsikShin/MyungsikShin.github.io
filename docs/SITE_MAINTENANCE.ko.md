# 학술 홈페이지 관리

| 항목                    | 수정할 파일          |
| ----------------------- | -------------------- |
| 영문 소개               | `_pages/about.md`    |
| 연구 관심 분야와 방법   | `_pages/research.md` |
| 공개 CV                 | `_pages/cv.md`       |
| 사이트 주소, 테마, 기능 | `_config.yml`        |
| Ruby 버전               | `.ruby-version`      |

`main`에 변경을 올리면 **Deploy site**가 빌드, 배포, 공개 페이지 확인을 실행한다. 수동 배포는 **Actions → Deploy site → Run workflow**에서 `main`을 선택한다. Pages의 게시 소스는 **GitHub Actions**를 사용한다.

Publications를 공개할 때는 `_bibliography/papers.bib`에 공개 가능한 항목을 추가하고, `_config.yml`의 `exclude`에서 `_pages/publications.md`를 제거한다. 공개용 CV PDF는 샘플 디렉터리인 `assets/pdf/`와 구분되는 경로에 두고 CV 페이지에서 링크한다.

로컬에서 Ruby와 Node.js를 설정한 뒤 다음 명령으로 미리 볼 수 있다.

```bash
bundle install
npm ci
bundle exec jekyll serve
```

배포 후 **Deploy site**에서 모바일 화면과 터치 메뉴를 자동으로 확인한다. 프로필 이미지는 `assets/profile/profile-placeholder.png`에 있다. 다른 이미지로 바꿀 때는 `_pages/about.md`의 이미지 경로와 대체 텍스트를 함께 수정한다. 전체 생성물의 로컬 링크 검사인 **Check for broken links on site**는 필요할 때 Actions에서 실행한다. Docker 이미지와 배지 자동 갱신은 상위 템플릿 유지보수용이다.
