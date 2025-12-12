# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

Docker for Python run & test

    # from Server folder (build image if needed)
    cd "C:\Users\shubh\OneDrive\Desktop\PersonalProjects\Capstone Project\Server"
    docker build -t coderank/python-slim:latest docker/sandbox/python

    # create a test dir and code file
    $testDir = "$env:TEMP\coderank_test"
    New-Item -ItemType Directory -Path $testDir -Force
    'print("hello from test")' | Out-File -FilePath (Join-Path $testDir 'code.py') -Encoding utf8

    # create host out dir
    $hostOut = Join-Path $testDir 'out'
    New-Item -ItemType Directory -Path $hostOut -Force

    # run the sandbox image similar to ContainerManager (mount code readonly, mount out writable)
    docker run --rm -v "${testDir}\code.py:/sandbox/code.py:ro" -v "${hostOut}:/sandbox/out" coderank/python-slim:latest

    # show the produced result.json
    Get-Content (Join-Path $hostOut 'result.json') -Raw

Docker for Node run & test

1. Prepare the test files and host output dir
   $codePath = "${env:TEMP}\coderank_test_code.js"
   Set-Content -Path $codePath -Value 'console.log("hello from sandbox")' -Encoding utf8

   $hostOut = "${env:TEMP}\coderank_out"
   Remove-Item -Recurse -Force $hostOut -ErrorAction SilentlyContinue
   New-Item -ItemType Directory -Path $hostOut -Force

2. Run the container and print container-side files and logs (one-shot; prints ls and any stdout/stderr/result files)
   docker run --rm `-v "${codePath}:/sandbox/code.js:ro"`
   -v "${hostOut}:/sandbox/out" `coderank/node-slim:latest`
   sh -c "echo '--- /sandbox ---'; ls -la /sandbox || true; echo '--- /sandbox/out ---'; ls -la /sandbox/out || true; echo '--- stdout ---'; cat /sandbox/out/stdout.txt 2>/dev/null || true; echo '--- stderr ---'; cat /sandbox/out/stderr.txt 2>/dev/null || true; echo '--- result.json ---'; cat /sandbox/out/result.json 2>/dev/null || true"
