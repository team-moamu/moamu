# master → EC2 배포 준비

`master`에 push되면 GitHub Actions가 `web`·`api`는 해당 커밋에서, `ai`는 `team-moamu/moamu-ai`의 `develop` 최신 커밋에서 ARM64 이미지를 빌드합니다. ECR에 올린 이미지의 digest를 SSM Run Command로 기존 EC2에 전달합니다. 배포 스크립트는 기존 `/opt/moamu/compose.yaml`과 환경 파일을 유지하고, 이미지 override만 갱신합니다. 세 서비스의 상태 확인에 실패하면 이전 이미지로 되돌립니다.

## GitHub 설정

1. `team-moamu/moamu`의 `production` Environment를 만듭니다. 배포 전 수동 승인이 필요하면 이 Environment에 required reviewer를 지정합니다.
2. Environment variable `AWS_DEPLOY_ROLE_ARN`에 아래 IAM 역할 ARN을 넣습니다.
3. Environment secret `AI_REPO_READ_TOKEN`에 `team-moamu/moamu-ai`를 읽을 수 있는 fine-grained GitHub token을 넣습니다. 공개 저장소라면 workflow의 `token` 줄을 제거할 수 있습니다.
4. `master` 보호 규칙에서 이 workflow를 필수 검사로 지정하지 않습니다. 이 workflow는 merge 후 실행됩니다.

## AWS IAM 설정

AWS 계정에 GitHub OIDC 공급자 `token.actions.githubusercontent.com`이 없다면 먼저 만듭니다. Audience는 `sts.amazonaws.com`입니다. 이미 있다면 재사용합니다. `moamu-cloud-deploy` 역할의 신뢰 정책은 `production` Environment를 허용합니다. `master` 브랜치 제한은 GitHub Environment 설정으로 적용합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": {"Federated": "arn:aws:iam::539247467418:oidc-provider/token.actions.githubusercontent.com"},
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": {
        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
        "token.actions.githubusercontent.com:sub": "repo:team-moamu/moamu:environment:production"
      }
    }
  }]
}
```

GitHub Environment가 `production`일 때 OIDC subject가 Environment 형식으로 바뀝니다. 따라서 `production` Environment의 deployment branch 제한을 `master`로 설정하세요. 역할에 아래 권한 정책을 연결합니다. ECR push에 필요한 읽기 작업도 포함됩니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {"Effect": "Allow", "Action": "ecr:GetAuthorizationToken", "Resource": "*"},
    {
      "Effect": "Allow",
      "Action": ["ecr:BatchCheckLayerAvailability", "ecr:CompleteLayerUpload", "ecr:InitiateLayerUpload", "ecr:PutImage", "ecr:UploadLayerPart", "ecr:BatchGetImage"],
      "Resource": [
        "arn:aws:ecr:ap-northeast-2:539247467418:repository/moamu-prod-web",
        "arn:aws:ecr:ap-northeast-2:539247467418:repository/moamu-prod-api",
        "arn:aws:ecr:ap-northeast-2:539247467418:repository/moamu-prod-ai"
      ]
    },
    {
      "Effect": "Allow",
      "Action": "ssm:SendCommand",
      "Resource": [
        "arn:aws:ssm:ap-northeast-2::document/AWS-RunShellScript",
        "arn:aws:ec2:ap-northeast-2:539247467418:instance/i-0c23b94ecc5c4d706"
      ]
    },
    {"Effect": "Allow", "Action": "ssm:GetCommandInvocation", "Resource": "*"}
  ]
}
```

EC2에는 Docker Compose, AWS CLI, ECR 읽기 가능한 인스턴스 역할, `/opt/moamu/compose.yaml`, 그리고 기존 환경 파일 3개가 있어야 합니다. 현재 운영 중인 EC2의 값은 workflow에 반영되어 있습니다. EC2를 교체하면 `EC2_INSTANCE_ID`도 갱신해야 합니다.

`master`가 현재 `develop`의 Dockerfile을 포함한 뒤 처음 배포할 수 있습니다. 현재 배포 중인 Compose 파일의 서비스 이름은 `web`, `api`, `ai`여야 합니다.

현재 `develop`의 `frontend/nginx.conf`는 `/api/`와 `/health` 블록이 `server` 바깥에 있습니다. 웹 이미지를 빌드하기 전 이 구성을 별도로 수정해야 합니다. EC2 Compose에서는 API 프록시 대상도 `127.0.0.1:8080`이 아닌 `api:8080`이어야 합니다.
