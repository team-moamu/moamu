# MOAMU 백엔드 로컬 개발 환경

## 팀원 로컬 환경 세팅

사용하는 운영체제에 맞춰 **Windows (PowerShell)** 또는 **macOS (zsh / bash)** 명령을 순서대로 실행합니다.

### 1. 필수 프로그램

- JDK 21: `JAVA_HOME`을 JDK 설치 폴더로 지정하고 Java를 `PATH`에 등록합니다.
- Git
- Docker Desktop: Linux 컨테이너를 사용할 수 있도록 실행합니다.
- IntelliJ IDEA 또는 VS Code (Java 개발 확장 설치)

Gradle과 MySQL은 별도 설치하지 않습니다. Gradle은 Wrapper, MySQL은 Docker를 사용합니다.

#### Windows (PowerShell)

```powershell
java -version
git --version
docker version
```

#### macOS (zsh / bash)

```sh
java -version
git --version
docker version
```

Java 버전이 21인지, Docker의 Client와 Server 정보가 모두 표시되는지 확인합니다. IDE의 프로젝트 SDK와 Gradle JVM도 Java 21로 맞춥니다.

### 2. 저장소 내려받기

GitHub 저장소 화면의 **Code → HTTPS** 주소를 복사해 아래 자리표시자를 바꿉니다.

#### Windows (PowerShell)

```powershell
git clone <GitHub에서 복사한 저장소 주소> moamu
cd moamu/backend
.\gradlew.bat --version
```

#### macOS (zsh / bash)

```sh
git clone <GitHub에서 복사한 저장소 주소> moamu
cd moamu/backend
chmod +x gradlew
./gradlew --version
```

이후 명령은 모두 `backend/`에서 실행합니다. 최초 Gradle·의존성 다운로드에는 인터넷 연결이 필요합니다.

### 3. 개인 환경변수 파일 생성

#### Windows (PowerShell)

```powershell
Copy-Item .env.example .env
notepad .env
```

#### macOS (zsh / bash)

```sh
cp .env.example .env
open -e .env
```

이미 `.env`가 있다면 복사하지 말고 기존 파일을 수정합니다. 아래 비밀번호 자리표시자를 **본인이 정한 로컬 개발용 비밀번호**로 바꿉니다.

```dotenv
DB_URL=jdbc:mysql://127.0.0.1:3306/moamu
DB_USERNAME=moamu
DB_PASSWORD=개인_로컬_DB_비밀번호
REDIS_HOST=
REDIS_PORT=
JWT_SECRET=
AI_SERVER_URL=
TEST_MYSQL_IMAGE=mysql:8.4.11
```

`.env`는 Git에서 제외되며 팀원마다 따로 관리합니다. Spring Boot는 `.env`를 자동으로 읽지 않습니다.

### 4. 현재 터미널에 환경변수 로딩

사용하는 운영체제에 맞는 코드를 `backend/`에서 실행합니다. 아래 코드는 주석과 빈 값을 건너뛰고 현재 터미널 세션에 값을 등록합니다. `.env` 값은 따옴표 없이 작성합니다. 이 로더는 단순 `KEY=VALUE` 형식용이며 변수 치환과 여러 줄 값은 지원하지 않습니다.

#### Windows (PowerShell)

```powershell
Get-Content .env -Encoding UTF8 | ForEach-Object {
    if ($_ -match '^\s*([^#=\s]+)\s*=(.*)$') {
        $key = $matches[1]
        $value = $matches[2].Trim()
        if (-not [string]::IsNullOrWhiteSpace($value)) {
            [Environment]::SetEnvironmentVariable($key, $value, 'Process')
        }
    }
}

# Redis를 사용하지 않는 환경에서만 아래 명령을 실행합니다.
Remove-Item Env:REDIS_HOST, Env:REDIS_PORT -ErrorAction SilentlyContinue
```

#### macOS (zsh / bash)

```sh
while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
        *=*) ;;
        *) continue ;;
    esac
    key=$(printf '%s' "${line%%=*}" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
    value=$(printf '%s' "${line#*=}" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
    case "$key" in
        ''|[0-9]*|*[!a-zA-Z0-9_]*) continue ;;
    esac
    [ -n "$value" ] && export "$key=$value"
done < .env

# Redis를 사용하지 않는 환경에서만 아래 명령을 실행합니다.
unset REDIS_HOST REDIS_PORT
```

환경변수는 현재 터미널과 여기서 실행한 프로그램에만 적용됩니다. 새 터미널을 열거나 `.env`를 수정하면 다시 로딩합니다. Redis를 사용하는 경우 위 `Remove-Item` 또는 `unset`을 생략하고 [인프라 README의 접속 안내](../infra/README.md#redis-접속-및-회원가입-담당자-안내)에 따라 실제 접속 정보를 등록합니다. 빈 Redis 값을 주입하면 기본값이 적용되지 않을 수 있습니다.

### 5. 개인 Docker MySQL 준비

[인프라 README](../infra/README.md)에 따라 Docker MySQL과 Redis를 실행합니다.

### 6. 백엔드 실행

환경변수를 로딩한 터미널에서 실행합니다.

#### Windows (PowerShell)

```powershell
.\gradlew.bat bootRun --args="--spring.profiles.active=local"
```

#### macOS (zsh / bash)

```sh
./gradlew bootRun --args="--spring.profiles.active=local"
```

`Started BackendApplication` 로그가 나타나면 시작된 것입니다. 기본 포트는 8080이며 `Ctrl+C`로 종료합니다.

- Swagger UI: http://localhost:8080/swagger-ui/index.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs

현재 기본 인증 계정은 `user`이고, 비밀번호는 시작 로그의 `Using generated security password`에 표시됩니다. 서버 재시작 시 바뀝니다. 로그인 화면이나 401 응답은 기본 보안 설정에 따른 동작입니다. API 목록은 Swagger UI에서 확인합니다.

IDE에서 직접 실행한다면 Java 21을 선택하고, 실행 구성에 `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `SPRING_PROFILES_ACTIVE=local`을 등록합니다. Redis 변수는 준비 전까지 생략합니다. IDE의 `.env` 로딩 기능을 사용한다면 빈 Redis 값이 주입되지 않도록 확인합니다.

#### VS Code에서 실행

저장소 루트 `moamu/`를 VS Code로 열고 권장 확장인 **Extension Pack for Java**를 설치합니다. Java 실행 환경은 각자의 PC에서 JDK 21로 설정합니다.

1. `backend/.env.example`을 `backend/.env`로 복사하고 본인 MySQL의 포트·계정·비밀번호를 입력합니다. 이미 파일이 있다면 기존 파일을 수정합니다.
2. Redis가 준비되지 않았다면 `.env`의 `REDIS_HOST`, `REDIS_PORT` 항목은 삭제하거나 `#`으로 주석 처리합니다. 빈 값으로 전달하지 않습니다.
3. Docker MySQL을 실행한 뒤 **실행 및 디버그**에서 **MOAMU Backend (local)**을 선택하고 `F5`를 누릅니다. 디버깅 없이 실행하려면 `Ctrl+F5`를 누릅니다.

공유된 `.vscode/launch.json`이 `local` 프로필을 지정하고 `backend/.env`를 읽어 서버에 전달하므로 PowerShell 환경변수 로딩은 필요하지 않습니다. 이 설정은 VS Code 실행 구성에만 적용되며, 터미널에서 `bootRun`을 직접 실행할 때는 위 환경변수 로딩 과정이 필요합니다. 서버 시작 시 Flyway가 연결한 DB에 미적용 마이그레이션을 적용합니다.

Git에는 `.vscode/launch.json`, `.vscode/extensions.json`, `.env.example`을 공유합니다. 개인 `.env`와 JDK 설치 경로 등 개인 VS Code 설정은 공유하지 않습니다.

### 7. 빌드와 테스트

#### Windows (PowerShell)

```powershell
.\gradlew.bat clean build
```

#### macOS (zsh / bash)

```sh
./gradlew clean build
```

Docker가 실행 중이어야 합니다. 테스트는 `test` 프로필과 MySQL Testcontainers로 별도 임시 DB를 만들며, 개인 개발 DB 접속 정보를 사용하지 않습니다. 처음 실행하면 MySQL 이미지 다운로드로 시간이 걸릴 수 있습니다.

#### Windows (PowerShell)

```powershell
# 테스트만 실행
.\gradlew.bat test

# Docker 없이 컴파일·패키징만 확인 (테스트 검증 제외)
.\gradlew.bat build -x test
```

#### macOS (zsh / bash)

```sh
# 테스트만 실행
./gradlew test

# Docker 없이 컴파일·패키징만 확인 (테스트 검증 제외)
./gradlew build -x test
```

테스트 보고서: `backend/build/reports/tests/test/index.html`

macOS에서 실행 권한 오류가 발생하면 `backend/`에서 `chmod +x gradlew`를 실행합니다. 환경변수는 IDE 실행 구성 또는 4절의 운영체제별 로더로 등록합니다.

## 자주 발생하는 문제

| 증상 | 확인할 내용 |
| --- | --- |
| Java / Gradle JVM 버전 오류 | `JAVA_HOME`, Java 버전, IDE SDK·Gradle JVM이 모두 Java 21인지 확인 |
| `DB_URL` 관련 오류 | `.env` 생성만으로는 로딩되지 않음. 같은 터미널에서 환경변수 로더 실행 |
| MySQL 연결 거부 | Docker 실행, 컨테이너 상태, 초기화 완료 여부, 호스트 포트와 DB URL 확인 |
| `Access denied` / DB 없음 | DB 계정·비밀번호·DB 이름과 기존 볼륨의 초기 설정 확인 |
| Redis 포트 변환 오류 | 빈 `REDIS_PORT` 주입 여부 확인 후 Redis 환경변수 제거 |
| 8080 포트 사용 중 | 기존 서버 종료 또는 `--args="--spring.profiles.active=local --server.port=8081"`로 실행 |
| 테스트가 Docker를 찾지 못함 | Docker Desktop 실행 및 Linux 컨테이너 모드 확인 |
| Swagger 로그인 요구 / 401 | 시작 로그의 임시 비밀번호로 기본 인증 사용 |
